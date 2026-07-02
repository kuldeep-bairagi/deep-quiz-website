export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    let errorMessage = 'An error occurred';
    
    if (typeof errorData.message === 'string') {
      errorMessage = errorData.message;
    } else if (typeof errorData.message?.message === 'string') {
      errorMessage = errorData.message.message;
    } else if (Array.isArray(errorData.message)) {
      errorMessage = errorData.message.join(', ');
    } else if (errorData.error && typeof errorData.error === 'string') {
      errorMessage = errorData.error;
    } else if (typeof errorData === 'string') {
      errorMessage = errorData;
    } else {
      errorMessage = JSON.stringify(errorData);
    }

    throw new Error(errorMessage);
  }

  return response.json();
}

export const authAPI = {
  login: (data: any) => fetchApi('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) => fetchApi('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => fetchApi('/auth/me'),
};

export const userAPI = {
  getProfile: (userId: string) => fetchApi(`/users/${userId}`),
  updateProfile: (userId: string, data: any) => fetchApi(`/users/${userId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  getAnalytics: (userId: string) => fetchApi(`/users/${userId}/analytics`),
  getDashboard: (userId: string) => fetchApi(`/users/${userId}/dashboard`),
  toggleBookmark: (userId: string, questionId: string) => fetchApi(`/users/${userId}/bookmarks/${questionId}`, { method: 'POST' })
};

export const quizAPI = {
  getCategories: () => fetchApi('/categories'),
  getCategoryBySlug: (slug: string) => fetchApi(`/categories/${slug}`),
  getCategoryDetail: (id: string) => fetchApi(`/categories/${id}`),
  getTopics: () => fetchApi('/topics'),
  getTopicQuestions: (topicId: string) => fetchApi(`/questions?topicId=${topicId}`),
  validateAnswer: (questionId: string, selectedOptionId: string) =>
    fetchApi('/questions/validate-answer', { method: 'POST', body: JSON.stringify({ questionId, selectedOptionId }) }),
  generate: (data: { topicId?: string, topicName: string, questionCount: number, difficulty: number, syllabusText?: string }) => 
    fetchApi('/ai/generate-quiz', { method: 'POST', body: JSON.stringify(data) }),
  submitResult: (data: any) => fetchApi('/results/submit', { method: 'POST', body: JSON.stringify(data) }),
  getLeaderboard: (topicId: string, period: string) => fetchApi(`/leaderboard?topicId=${topicId}&period=${period}`),
  
  // Offline API mappings
  getQuizzes: (params?: { categoryId?: string, difficulty?: number, search?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return fetchApi(`/quizzes?${query}`);
  },
  getQuizDetail: (id: string, mode?: string) => fetchApi(`/quiz/${id}${mode ? `?mode=${mode}` : ''}`),
  getReviewTopic: () => fetchApi('/quiz-review-topic'),
  startQuizSession: (topicId: string, mode?: string) => fetchApi('/quiz/start', { method: 'POST', body: JSON.stringify({ topicId, mode }) }),
  submitQuizSession: (data: any) => fetchApi('/quiz/submit', { method: 'POST', body: JSON.stringify(data) }),
  getQuizLeaderboard: (topicId: string) => fetchApi(`/leaderboard?topicId=${topicId}`),
  getUserProgress: () => fetchApi('/progress')
};

export const adminAPI = {
  getQuestions: (page = 1, limit = 50, status?: string) => fetchApi(`/admin/questions?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`),
  updateQuestionStatus: (id: string, status: string) => fetchApi(`/admin/questions/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteQuestion: (id: string) => fetchApi(`/admin/questions/${id}`, { method: 'DELETE' }),
  generateAiQuestions: (topicName: string, count: number) => fetchApi('/admin/questions/ai-bulk', { method: 'POST', body: JSON.stringify({ topicName, count }) }),
  getAnalyticsKPIs: () => fetchApi('/admin/analytics/kpis'),
  getAnalyticsCharts: () => fetchApi('/admin/analytics/charts'),
  getBillingStats: () => fetchApi('/admin/billing/stats'),
  importCsv: (file: File, topicId: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('topicId', topicId);
    return fetchApi('/admin/questions/import', {
      method: 'POST',
      body: formData,
    });
  },
  importJson: (payload: any, topicId: string) => {
    return fetchApi('/admin/questions/import-json', {
      method: 'POST',
      body: JSON.stringify({ payload, topicId }),
    });
  }
};

export const gamificationAPI = {
  getGlobalLeaderboard: () => fetchApi('/leaderboard/global'),
  grantXp: (amount: number) => fetchApi('/gamification/xp', { method: 'POST', body: JSON.stringify({ amount }) }),
  processStreak: () => fetchApi('/gamification/streak', { method: 'POST' }),
  spinWheel: () => fetchApi('/gamification/spin', { method: 'POST' }),
  getBattlePass: () => fetchApi('/gamification/battle-pass'),
};

export const leaderboardAPI = {
  getAdvancedLeaderboard: (params: { period?: string, scope?: string, page?: number, limit?: number, search?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return fetchApi(`/leaderboard/advanced?${query}`);
  }
};

export const aiAPI = {
  extractText: async (file: File) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);
    
    const res = await fetch(`${API_URL}/ai/extract-text`, {
      method: 'POST',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: formData
    });
    
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.message || 'Failed to extract text from file');
    }
    
    return res.json();
  },
  chatTutor: (message: string, history: any[]) => fetchApi('/ai/tutor', { method: 'POST', body: JSON.stringify({ message, history }) }),
  getAnalysis: (userId: string) => fetchApi(`/ai/analysis/${userId}`),
  generateStudyPlan: () => fetchApi('/ai/study-plan', { method: 'POST' }),
  generateFlashcards: (topicId: string) => fetchApi('/ai/flashcards', { method: 'POST', body: JSON.stringify({ topicId }) })
};

export const reviewAPI = {
  getMistakes: () => fetchApi('/review/mistakes'),
};

export const subscriptionsAPI = {
  getInfo: () => fetchApi('/subscriptions/info'),
  checkout: (data: { provider: string, plan: string, interval: string, couponCode?: string }) => fetchApi('/subscriptions/checkout', { method: 'POST', body: JSON.stringify(data) }),
  cancel: () => fetchApi('/subscriptions/cancel', { method: 'POST' }),
  getInvoices: () => fetchApi('/subscriptions/invoices'),
  validateCoupon: (code: string) => fetchApi(`/subscriptions/validate-coupon?code=${code}`),
  createPortalSession: () => fetchApi('/subscriptions/portal', { method: 'POST' }),
};

export const communityAPI = {
  getPosts: (groupId?: string) => fetchApi(`/community/posts${groupId ? `?groupId=${groupId}` : ''}`),
  createPost: (data: { content: string, groupId?: string, topicId?: string }) => fetchApi('/community/posts', { method: 'POST', body: JSON.stringify(data) }),
  getComments: (postId: string) => fetchApi(`/community/comments/${postId}`),
  createComment: (postId: string, content: string) => fetchApi('/community/comments', { method: 'POST', body: JSON.stringify({ postId, content }) }),
  getGroups: (my?: boolean) => fetchApi(`/community/groups${my ? '?my=true' : ''}`),
  createGroup: (data: { name: string, description?: string, isPrivate?: boolean }) => fetchApi('/community/groups', { method: 'POST', body: JSON.stringify(data) }),
  joinGroup: (id: string) => fetchApi(`/community/groups/${id}/join`, { method: 'POST' })
};

export const socialAPI = {
  getMessages: (userId?: string, groupId?: string) => {
    const q = new URLSearchParams();
    if (userId) q.append('userId', userId);
    if (groupId) q.append('groupId', groupId);
    return fetchApi(`/social/messages?${q.toString()}`);
  },
  sendMessage: (content: string, receiverId?: string, groupId?: string) => fetchApi('/social/messages', { method: 'POST', body: JSON.stringify({ content, receiverId, groupId }) }),
  getMyChallenges: () => fetchApi('/social/challenges'),
  sendChallenge: (challengedId: string, topicId: string, wager: number) => fetchApi('/social/challenges', { method: 'POST', body: JSON.stringify({ challengedId, topicId, wager }) }),
  updateChallenge: (id: string, status: string) => fetchApi(`/social/challenges/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
};

export const progressAPI = {
  getSummary: () => fetchApi('/users/me/progress/summary'),
  getCategories: () => fetchApi('/users/me/progress/categories'),
  getHistory: () => fetchApi('/users/me/progress/history'),
};
