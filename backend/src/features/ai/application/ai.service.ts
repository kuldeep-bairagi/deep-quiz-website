import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { QuestionsService } from '../../questions/application/questions.service';
import { GenerateQuizDto } from '../presentation/dto/generate-quiz.dto';
import { CreateQuestionDto } from '../../questions/presentation/dto/create-question.dto';
import { PrismaService } from '../../../prisma/prisma.service';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(
    private readonly questionsService: QuestionsService,
    private prisma: PrismaService
  ) {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    // Using gemini-1.5-flash for speed and JSON structure support
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  private async checkLimits(userId: string, action: string) {
    const sub = await this.prisma.subscription.findUnique({ where: { userId } });
    const isPro = sub?.plan === 'PRO' && sub?.status === 'ACTIVE';
    
    if (!isPro) {
      const today = new Date();
      today.setHours(0,0,0,0);
      
      const count = await this.prisma.activityLog.count({
        where: { userId, action, createdAt: { gte: today } }
      });
      
      // Limit 3 AI actions per day for free users
      if (count >= 3) {
        throw new InternalServerErrorException('Daily AI generation limit reached. Please upgrade to Pro.');
      }
    }
  }

  private async logAction(userId: string, action: string, metadata: any = {}) {
    if (userId !== 'admin_bulk') {
      await this.prisma.activityLog.create({
        data: { userId, action, metadata }
      });
    }
  }

  async generateQuiz(generateQuizDto: GenerateQuizDto, userId?: string) {
    if (userId && userId !== 'admin_bulk') {
      await this.checkLimits(userId, 'GENERATE_AI_QUIZ');
      await this.logAction(userId, 'GENERATE_AI_QUIZ', { topicName: generateQuizDto.topicName });
    }

    const { topicId, topicName, questionCount, difficulty } = generateQuizDto;

    const prompt = `You are an expert educational AI. Generate ${questionCount} multiple-choice questions about "${topicName}" at a difficulty level of ${difficulty} (out of 5). Each question MUST have exactly 4 options, and exactly 1 option must be correct.
Return ONLY valid JSON in this exact structure:
{
  "questions": [
    {
      "content": "Question text here",
      "explanation": "Explanation for the correct answer",
      "options": [
        { "content": "Option text", "isCorrect": true },
        { "content": "Option text", "isCorrect": false },
        { "content": "Option text", "isCorrect": false },
        { "content": "Option text", "isCorrect": false }
      ]
    }
  ]
}`;

    try {
      let rawQuestions: any[] = [];
      
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
        // Mock generation
        for(let i=0; i<questionCount; i++) {
          rawQuestions.push({
            content: `Mock Question ${i+1} for ${topicName}?`,
            explanation: `Explanation for mock question ${i+1}`,
            options: [
              { content: "Option A (Correct)", isCorrect: true },
              { content: "Option B", isCorrect: false },
              { content: "Option C", isCorrect: false },
              { content: "Option D", isCorrect: false }
            ]
          });
        }
      } else {
        const result = await this.model.generateContent(prompt);
        const responseText = result.response.text();
        
        // Strip markdown code blocks if Gemini returns them
        const cleanJsonStr = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        
        const jsonResponse = JSON.parse(cleanJsonStr);
        rawQuestions = jsonResponse.questions || [];
      }

      const createdQuestions = [];
      let currentTopicId = topicId;

      if (!currentTopicId) {
        // Create a generic category if none exists
        let category = await this.prisma.category.findFirst();
        if (!category) {
          category = await this.prisma.category.create({
            data: { name: 'AI Generated', slug: 'ai-generated' }
          });
        }
        
        // Create the new topic
        const topic = await this.prisma.topic.create({
          data: {
            name: topicName,
            slug: topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
            categoryId: category.id
          }
        });
        currentTopicId = topic.id;
      }

      for (const q of rawQuestions) {
        if (!q.options || q.options.length < 2) continue;

        const createDto: CreateQuestionDto = {
          content: q.content,
          difficulty: difficulty,
          topicId: currentTopicId,
          options: q.options,
        };

        const created = await this.questionsService.create(createDto);
        
        // Add explanation if provided
        if (q.explanation) {
          await this.prisma.question.update({
            where: { id: created.id },
            data: { explanation: q.explanation }
          });
        }
        
        createdQuestions.push(created);
      }

      return {
        success: true,
        generatedCount: createdQuestions.length,
        questions: createdQuestions,
        topicId: currentTopicId
      };

    } catch (error) {
      console.error('Gemini Generation Error:', error);
      throw new InternalServerErrorException('Failed to generate quiz from Gemini AI');
    }
  }

  // --- NEW GEMINI FEATURES ---

  async tutorChat(userId: string, message: string, history: any[] = []) {
    await this.checkLimits(userId, 'AI_TUTOR_CHAT');
    await this.logAction(userId, 'AI_TUTOR_CHAT');
    
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
      return {
        reply: `This is a mock AI Tutor response to: "${message}". Set GEMINI_API_KEY to enable real AI.`
      };
    }

    // Construct chat format for Gemini
    const chat = this.model.startChat({
      history: history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }]
      }))
    });

    const prompt = `You are a personalized AI Tutor. The user says: "${message}". Give a helpful, educational response. Keep it concise, engaging, and encouraging. Use markdown formatting if needed.`;
    
    const result = await chat.sendMessage([{text: prompt}]);
    
    return {
      reply: result.response.text()
    };
  }

  async analyzePerformance(userId: string) {
    const wrongAnswers = await this.prisma.wrongAnswer.findMany({
      where: { userId },
      include: { question: { include: { topic: true } } }
    });

    if (wrongAnswers.length === 0) {
      return { analysis: "You haven't made any mistakes yet! Keep taking quizzes to get personalized analysis.", mistakesByTopic: {} };
    }

    const mistakesByTopic = wrongAnswers.reduce((acc, curr) => {
      const tName = curr.question.topic?.name || 'General';
      acc[tName] = (acc[tName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
      return { analysis: "Mock AI analysis: You are doing well, but keep practicing to improve your skills.", mistakesByTopic };
    }

    const prompt = `Act as an expert learning analyst. Here is a student's mistake count by topic: ${JSON.stringify(mistakesByTopic)}. Write a 2-paragraph performance analysis, identifying their weakest topics and suggesting a learning strategy.`;

    const result = await this.model.generateContent(prompt);
    
    return { analysis: result.response.text(), mistakesByTopic };
  }

  async generateStudyPlan(userId: string) {
    const analysis = await this.analyzePerformance(userId);
    
    let json: { plan: any[] } = { plan: [] };
    
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
      json = {
        plan: [
          { day: 1, topic: "Mock Topic 1", activities: ["Read Mock Content"] }
        ]
      };
    } else {
      const prompt = `Based on these weak topics: ${JSON.stringify(analysis.mistakesByTopic)}, generate a structured 7-day study plan.
Return ONLY valid JSON in this structure:
{
  "plan": [
    { "day": 1, "topic": "Topic Name", "activities": ["Read X", "Practice Y"] }
  ]
}`;

      const result = await this.model.generateContent(prompt);
      const cleanJsonStr = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      json = JSON.parse(cleanJsonStr);
    }

    const plan = await this.prisma.studyPlan.create({
      data: {
        userId,
        topicId: Object.keys(analysis.mistakesByTopic)[0] || (await this.prisma.topic.findFirst())?.id || 'default',
        content: json.plan,
        status: 'ACTIVE'
      }
    });

    return plan;
  }

  async generateFlashcards(topicId: string) {
    const topic = await this.prisma.topic.findUnique({ where: { id: topicId } });
    if (!topic) throw new NotFoundException('Topic not found');

    let json: { flashcards: any[] } = { flashcards: [] };
    
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
      json = {
        flashcards: [
          { front: "Mock Flashcard 1 Front", back: "Mock Flashcard 1 Back" }
        ]
      };
    } else {
      const prompt = `Generate 10 highly educational flashcards for the topic "${topic.name}".
Return ONLY valid JSON in this structure:
{
  "flashcards": [
    { "front": "Concept or Question", "back": "Definition or Answer" }
  ]
}`;

      const result = await this.model.generateContent(prompt);
      const cleanJsonStr = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      json = JSON.parse(cleanJsonStr);
    }

    const savedCards = [];
    for (const card of json.flashcards) {
      savedCards.push(await this.prisma.flashcard.create({
        data: {
          topicId,
          front: card.front,
          back: card.back,
        }
      }));
    }

    return savedCards;
  }
}
