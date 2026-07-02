"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const questions_service_1 = require("../../questions/application/questions.service");
const prisma_service_1 = require("../../../prisma/prisma.service");
const generative_ai_1 = require("@google/generative-ai");
let AiService = class AiService {
    questionsService;
    prisma;
    genAI;
    model;
    constructor(questionsService, prisma) {
        this.questionsService = questionsService;
        this.prisma = prisma;
        this.genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    }
    async checkLimits(userId, action) {
        if (action !== 'GENERATE_AI_QUIZ')
            return;
        const subscription = await this.prisma.subscription.findUnique({ where: { userId } });
        const plan = subscription?.plan || 'FREE';
        if (plan === 'PRO' || plan === 'PREMIUM')
            return;
        let usage = await this.prisma.usage.findUnique({ where: { userId } });
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (!usage) {
            usage = await this.prisma.usage.create({
                data: { userId, quizzesGenerated: 0, lastResetDate: today }
            });
        }
        else if (usage.lastResetDate < today) {
            usage = await this.prisma.usage.update({
                where: { userId },
                data: { quizzesGenerated: 0, lastResetDate: today }
            });
        }
        const limit = plan === 'BASIC' ? 20 : 5;
        if (usage.quizzesGenerated >= limit) {
            throw new common_1.BadRequestException(`Daily limit reached. Upgrade your plan to generate more quizzes.`);
        }
        await this.prisma.usage.update({
            where: { userId },
            data: { quizzesGenerated: usage.quizzesGenerated + 1 }
        });
    }
    async logAction(userId, action, metadata = {}) {
        if (userId !== 'admin_bulk') {
            await this.prisma.activityLog.create({
                data: { userId, action, metadata },
            });
        }
    }
    async generateQuiz(generateQuizDto, userId) {
        if (userId && userId !== 'admin_bulk') {
            await this.checkLimits(userId, 'GENERATE_AI_QUIZ');
            await this.logAction(userId, 'GENERATE_AI_QUIZ', {
                topicName: generateQuizDto.topicName,
            });
        }
        const { topicId, topicName, questionCount, difficulty } = generateQuizDto;
        let prompt = `You are an expert educational AI. Generate ${questionCount} multiple-choice questions about "${topicName}" at a difficulty level of ${difficulty} (out of 5). Each question MUST have exactly 4 options, and exactly 1 option must be correct.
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
        if (generateQuizDto.syllabusText) {
            prompt = `You are an expert educational AI. Generate ${questionCount} multiple-choice questions about "${topicName}" at a difficulty level of ${difficulty} (out of 5). 
IMPORTANT INSTRUCTION: You MUST generate the questions STRICTLY based on the following syllabus/notes provided by the user. Do NOT include outside information not covered in these notes if possible.

SYLLABUS/NOTES:
${generateQuizDto.syllabusText}

Each question MUST have exactly 4 options, and exactly 1 option must be correct.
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
        }
        try {
            let rawQuestions = [];
            if (!process.env.GEMINI_API_KEY ||
                process.env.GEMINI_API_KEY === 'mock') {
                if (generateQuizDto.syllabusText) {
                    rawQuestions = this.generateQuestionsFromSyllabusLocal(generateQuizDto.syllabusText, questionCount, topicName);
                }
                else {
                    rawQuestions = this.generateQuestionsFromTopicLocal(topicName, questionCount);
                }
            }
            else {
                const result = await this.model.generateContent(prompt);
                const responseText = result.response.text();
                const cleanJsonStr = responseText
                    .replace(/```json\n?/g, '')
                    .replace(/```\n?/g, '')
                    .trim();
                const jsonResponse = JSON.parse(cleanJsonStr);
                rawQuestions = jsonResponse.questions || [];
            }
            const createdQuestions = [];
            let currentTopicId = topicId;
            if (!currentTopicId) {
                let category = await this.prisma.category.findFirst({
                    where: { name: 'AI Generated' }
                });
                if (!category) {
                    category = await this.prisma.category.create({
                        data: { name: 'AI Generated', slug: 'ai-generated' },
                    });
                }
                let topic = await this.prisma.topic.findFirst({
                    where: { categoryId: category.id, name: topicName },
                });
                if (!topic) {
                    topic = await this.prisma.topic.create({
                        data: {
                            name: topicName,
                            slug: topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
                                '-' +
                                Date.now(),
                            categoryId: category.id,
                        },
                    });
                }
                currentTopicId = topic.id;
            }
            for (const q of rawQuestions) {
                if (!q.options || q.options.length < 2)
                    continue;
                const createDto = {
                    content: q.content,
                    difficulty: difficulty,
                    topicId: currentTopicId,
                    options: q.options,
                };
                const created = await this.questionsService.create(createDto);
                if (q.explanation) {
                    await this.prisma.question.update({
                        where: { id: created.id },
                        data: { explanation: q.explanation },
                    });
                }
                createdQuestions.push(created);
            }
            return {
                success: true,
                generatedCount: createdQuestions.length,
                questions: createdQuestions,
                topicId: currentTopicId,
            };
        }
        catch (error) {
            console.error('Gemini Generation Error:', error);
            console.warn('Falling back to local question generation from syllabus...');
            try {
                let rawQuestions = [];
                if (generateQuizDto.syllabusText) {
                    rawQuestions = this.generateQuestionsFromSyllabusLocal(generateQuizDto.syllabusText, questionCount, topicName);
                }
                else {
                    rawQuestions = this.generateQuestionsFromTopicLocal(topicName, questionCount);
                }
                const createdQuestions = [];
                let currentTopicId = topicId;
                if (!currentTopicId) {
                    let category = await this.prisma.category.findFirst({
                        where: { name: 'AI Generated' },
                    });
                    if (!category) {
                        category = await this.prisma.category.create({
                            data: { name: 'AI Generated', slug: 'ai-generated' },
                        });
                    }
                    let topic = await this.prisma.topic.findFirst({
                        where: { categoryId: category.id, name: topicName },
                    });
                    if (!topic) {
                        topic = await this.prisma.topic.create({
                            data: {
                                name: topicName,
                                slug: topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
                                    '-' +
                                    Date.now(),
                                categoryId: category.id,
                            },
                        });
                    }
                    currentTopicId = topic.id;
                }
                for (const q of rawQuestions) {
                    if (!q.options || q.options.length < 2)
                        continue;
                    const createDto = {
                        content: q.content,
                        difficulty: difficulty,
                        topicId: currentTopicId,
                        options: q.options,
                    };
                    const created = await this.questionsService.create(createDto);
                    if (q.explanation) {
                        await this.prisma.question.update({
                            where: { id: created.id },
                            data: { explanation: q.explanation },
                        });
                    }
                    createdQuestions.push(created);
                }
                return {
                    success: true,
                    generatedCount: createdQuestions.length,
                    questions: createdQuestions,
                    topicId: currentTopicId,
                    fallback: true,
                };
            }
            catch (fallbackError) {
                console.error('Fallback Generation Error:', fallbackError);
                throw new common_1.InternalServerErrorException(fallbackError.message || 'Failed to generate quiz and local fallback failed');
            }
        }
    }
    async extractTextFromFile(file) {
        try {
            if (file.mimetype === 'application/pdf') {
                const pdfParse = require('pdf-parse');
                const data = await pdfParse(file.buffer);
                return data.text;
            }
            return file.buffer.toString('utf-8');
        }
        catch (e) {
            console.error('Extraction error details:', e);
            throw new Error(`Extraction failed: ${e.message}`);
        }
    }
    async tutorChat(userId, message, history = []) {
        await this.checkLimits(userId, 'AI_TUTOR_CHAT');
        await this.logAction(userId, 'AI_TUTOR_CHAT');
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
            return {
                reply: `This is a mock AI Tutor response to: "${message}". Set GEMINI_API_KEY to enable real AI.`,
            };
        }
        try {
            const chat = this.model.startChat({
                history: history.map((h) => ({
                    role: h.role === 'user' ? 'user' : 'model',
                    parts: [{ text: h.content }],
                })),
            });
            const prompt = `You are a personalized AI Tutor. The user says: "${message}". Give a helpful, educational response. Keep it concise, engaging, and encouraging. Use markdown formatting if needed.`;
            const result = await chat.sendMessage([{ text: prompt }]);
            return {
                reply: result.response.text(),
            };
        }
        catch (error) {
            console.error('Gemini Tutor Error:', error);
            return {
                reply: `This is a local AI Tutor response (fallback due to API key error) to: "${message}". Let me know how I can help you study!`,
            };
        }
    }
    async analyzePerformance(userId) {
        const wrongAnswers = await this.prisma.wrongAnswer.findMany({
            where: { userId },
            include: { question: { include: { topic: true } } },
        });
        if (wrongAnswers.length === 0) {
            return {
                analysis: "You haven't made any mistakes yet! Keep taking quizzes to get personalized analysis.",
                mistakesByTopic: {},
            };
        }
        const mistakesByTopic = wrongAnswers.reduce((acc, curr) => {
            const tName = curr.question.topic?.name || 'General';
            acc[tName] = (acc[tName] || 0) + 1;
            return acc;
        }, {});
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
            return {
                analysis: 'Mock AI analysis: You are doing well, but keep practicing to improve your skills.',
                mistakesByTopic,
            };
        }
        try {
            const prompt = `Act as an expert learning analyst. Here is a student's mistake count by topic: ${JSON.stringify(mistakesByTopic)}. Write a 2-paragraph performance analysis, identifying their weakest topics and suggesting a learning strategy.`;
            const result = await this.model.generateContent(prompt);
            return { analysis: result.response.text(), mistakesByTopic };
        }
        catch (error) {
            console.error('Gemini Analysis Error:', error);
            return {
                analysis: `Local Performance Analysis (fallback): You have made some mistakes in the following topics: ${Object.entries(mistakesByTopic)
                    .map(([t, count]) => `${t} (${count} mistakes)`)
                    .join(', ')}. Keep practicing these areas to build your mastery!`,
                mistakesByTopic,
            };
        }
    }
    async generateStudyPlan(userId) {
        const analysis = await this.analyzePerformance(userId);
        let json = { plan: [] };
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
            json = {
                plan: [
                    { day: 1, topic: 'Mock Topic 1', activities: ['Read Mock Content'] },
                ],
            };
        }
        else {
            try {
                const prompt = `Based on these weak topics: ${JSON.stringify(analysis.mistakesByTopic)}, generate a structured 7-day study plan.
Return ONLY valid JSON in this structure:
{
  "plan": [
    { "day": 1, "topic": "Topic Name", "activities": ["Read X", "Practice Y"] }
  ]
}`;
                const result = await this.model.generateContent(prompt);
                const cleanJsonStr = result.response
                    .text()
                    .replace(/```json\n?/g, '')
                    .replace(/```\n?/g, '')
                    .trim();
                json = JSON.parse(cleanJsonStr);
            }
            catch (error) {
                console.error('Gemini Study Plan Error:', error);
                const weakTopic = Object.keys(analysis.mistakesByTopic)[0] || 'General';
                json = {
                    plan: Array.from({ length: 7 }, (_, i) => ({
                        day: i + 1,
                        topic: weakTopic,
                        activities: [
                            `Review mistakes in ${weakTopic}`,
                            `Solve 5 practice questions about ${weakTopic}`,
                        ],
                    })),
                };
            }
        }
        const plan = await this.prisma.studyPlan.create({
            data: {
                userId,
                topicId: Object.keys(analysis.mistakesByTopic)[0] ||
                    (await this.prisma.topic.findFirst())?.id ||
                    'default',
                content: json.plan,
                status: 'ACTIVE',
            },
        });
        return plan;
    }
    async generateFlashcards(topicId) {
        const topic = await this.prisma.topic.findUnique({
            where: { id: topicId },
        });
        if (!topic)
            throw new common_1.NotFoundException('Topic not found');
        let json = { flashcards: [] };
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock') {
            json = {
                flashcards: [
                    { front: 'Mock Flashcard 1 Front', back: 'Mock Flashcard 1 Back' },
                ],
            };
        }
        else {
            try {
                const prompt = `Generate 10 highly educational flashcards for the topic "${topic.name}".
Return ONLY valid JSON in this structure:
{
  "flashcards": [
    { "front": "Concept or Question", "back": "Definition or Answer" }
  ]
}`;
                const result = await this.model.generateContent(prompt);
                const cleanJsonStr = result.response
                    .text()
                    .replace(/```json\n?/g, '')
                    .replace(/```\n?/g, '')
                    .trim();
                json = JSON.parse(cleanJsonStr);
            }
            catch (error) {
                console.error('Gemini Flashcards Error:', error);
                json = {
                    flashcards: [
                        {
                            front: `What is the core definition of ${topic.name}?`,
                            back: `The fundamental principles and concepts defining ${topic.name}.`,
                        },
                        {
                            front: `Name a primary application of ${topic.name}.`,
                            back: `Practical usage of ${topic.name} in modern industrial contexts.`,
                        },
                    ],
                };
            }
        }
        const savedCards = [];
        for (const card of json.flashcards) {
            savedCards.push(await this.prisma.flashcard.create({
                data: {
                    topicId,
                    front: card.front,
                    back: card.back,
                },
            }));
        }
        return savedCards;
    }
    generateQuestionsFromSyllabusLocal(syllabusText, count, topicName) {
        const sentences = syllabusText
            .split(/[.!?]\s+/)
            .map((s) => s.trim())
            .filter((s) => s.length > 20);
        const questions = [];
        if (sentences.length === 0) {
            return this.generateQuestionsFromTopicLocal(topicName, count);
        }
        for (let i = 0; i < count; i++) {
            const targetSentence = sentences[i % sentences.length];
            let questionContent = '';
            let correctAnswer = '';
            const explanation = `Based on the notes: "${targetSentence}"`;
            const definitionMatches = targetSentence.match(/(.+?)\s+(is a|is the|are the|deals with|means)\s+(.+)/i);
            if (definitionMatches) {
                const subject = definitionMatches[1].trim();
                const definition = definitionMatches[3].trim();
                if (Math.random() > 0.5) {
                    questionContent = `According to the syllabus, what is defined as: "${definition.length > 80 ? definition.substring(0, 80) + '...' : definition}"?`;
                    correctAnswer = subject;
                }
                else {
                    questionContent = `Based on the notes, "${subject}" ${definitionMatches[2]} which of the following?`;
                    correctAnswer =
                        definition.length > 80
                            ? definition.substring(0, 80) + '...'
                            : definition;
                }
            }
            else {
                questionContent = `Based on the syllabus notes for ${topicName}, which of the following is true?`;
                correctAnswer = targetSentence;
            }
            questionContent = `${questionContent} (Variant ${i + 1})`;
            const wrongOptions = [];
            let attempts = 0;
            while (wrongOptions.length < 3 && attempts < 20) {
                const randomSentence = sentences[Math.floor(Math.random() * sentences.length)];
                if (randomSentence !== targetSentence) {
                    const cleanWrong = randomSentence.length > 80
                        ? randomSentence.substring(0, 80) + '...'
                        : randomSentence;
                    if (!wrongOptions.includes(cleanWrong)) {
                        wrongOptions.push(cleanWrong);
                    }
                }
                attempts++;
            }
            while (wrongOptions.length < 3) {
                wrongOptions.push(`An unrelated concept in ${topicName} study module (${wrongOptions.length + 1}).`);
            }
            const options = [
                { content: correctAnswer, isCorrect: true },
                ...wrongOptions.map((content) => ({ content, isCorrect: false })),
            ];
            const shuffledOptions = options.sort(() => Math.random() - 0.5);
            questions.push({
                content: questionContent,
                explanation,
                options: shuffledOptions,
            });
        }
        return questions;
    }
    generateQuestionsFromTopicLocal(topicName, count) {
        const questions = [];
        const templates = [
            {
                question: `What is the primary focus or objective of ${topicName}?`,
                correct: `Understanding and optimizing the core principles of ${topicName}.`,
                wrongs: [
                    `Applying unrelated fields to general studies.`,
                    `Bypassing systematic analysis of ${topicName}.`,
                    `Sticking to outdated legacy methodologies without development.`,
                ]
            },
            {
                question: `Which of the following best describes a key concept in ${topicName}?`,
                correct: `The systematic application of structured methodologies to analyze ${topicName} elements.`,
                wrongs: [
                    `A purely theoretical construct with no practical relevance.`,
                    `A random set of observations independent of ${topicName}.`,
                    `Discarding fundamental standards in favor of arbitrary designs.`,
                ]
            },
            {
                question: `In the study of ${topicName}, why is systematic evaluation important?`,
                correct: `It ensures reliability, efficiency, and safety in implementing ${topicName} solutions.`,
                wrongs: [
                    `It slows down progress without adding any real value.`,
                    `It is a formality that can be skipped in modern projects.`,
                    `It increases the likelihood of critical failures.`,
                ]
            },
            {
                question: `What is a primary challenge typically encountered in ${topicName}?`,
                correct: `Managing complexity and integrating diverse components under ${topicName} constraints.`,
                wrongs: [
                    `Having too much budget and excessive resources.`,
                    `The complete lack of interest from modern engineering sectors.`,
                    `Simple repetitive tasks requiring no skill or analysis.`,
                ]
            },
            {
                question: `Which of the following is a core benefit of implementing modern techniques in ${topicName}?`,
                correct: `Significant improvement in precision, performance, and long-term sustainability.`,
                wrongs: [
                    `Increased error rates and system downtime.`,
                    `Complete reliance on manual, slow, and error-prone procedures.`,
                    `Elimination of all standards and regulatory oversight.`,
                ]
            }
        ];
        for (let i = 0; i < count; i++) {
            const template = templates[i % templates.length];
            const options = [
                { content: template.correct, isCorrect: true },
                ...template.wrongs.map(w => ({ content: w, isCorrect: false }))
            ];
            const shuffledOptions = options.sort(() => Math.random() - 0.5);
            questions.push({
                content: template.question,
                explanation: `This question checks your basic understanding of ${topicName} objectives and principles.`,
                options: shuffledOptions
            });
        }
        return questions;
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [questions_service_1.QuestionsService,
        prisma_service_1.PrismaService])
], AiService);
//# sourceMappingURL=ai.service.js.map