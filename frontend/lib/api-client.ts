'use client';

/**
 * GRADIA API CLIENT
 * Centralized API calls to backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Helper to get auth token
const getAuthToken = (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
};

// Helper for API requests
async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = getAuthToken();

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
}

// ============================================
// AUTH API
// ============================================
export const authApi = {
    login: (email: string, password: string) =>
        apiRequest<{ token: string; user: User }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),

    register: (data: { email: string; password: string; name: string }) =>
        apiRequest<{ token: string; user: User }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    googleLogin: (code: string) =>
        apiRequest<{ token: string; user: User }>('/auth/google', {
            method: 'POST',
            body: JSON.stringify({ code }),
        }),

    getMe: () => apiRequest<{ user: User }>('/auth/me'),

    logout: () => apiRequest('/auth/logout', { method: 'POST' }),

    updateProfile: (data: Partial<User>) =>
        apiRequest<{ user: User }>('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(data),
        }),
};

// ============================================
// USER API
// ============================================
export const userApi = {
    getStats: () => apiRequest<UserStats>('/users/stats'),

    getUsage: () => apiRequest<AIUsage>('/users/usage'),

    updateProfile: (data: Partial<User>) =>
        apiRequest<{ user: User }>('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(data),
        }),
};

// ============================================
// COURSES API
// ============================================
export const coursesApi = {
    getAll: () => apiRequest<Course[]>('/courses'),

    getById: (id: string) => apiRequest<Course>(`/courses/${id}`),

    create: (data: { title: string; description?: string }) =>
        apiRequest<Course>('/courses', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    addSubject: (courseId: string, data: { name: string }) =>
        apiRequest<Course>(`/courses/${courseId}/subjects`, {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    addChapter: (courseId: string, subjectId: string, data: { title: string }) =>
        apiRequest<Course>(`/courses/${courseId}/subjects/${subjectId}/chapters`, {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    addTopic: (courseId: string, subjectId: string, chapterId: string, data: { title: string }) =>
        apiRequest<Course>(`/courses/${courseId}/subjects/${subjectId}/chapters/${chapterId}/topics`, {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    delete: (id: string) =>
        apiRequest<void>(`/courses/${id}`, { method: 'DELETE' }),
};

// ============================================
// TASKS API
// ============================================
export const tasksApi = {
    getAll: (params?: { status?: string; priority?: string }) => {
        const query = params ? `?${new URLSearchParams(params).toString()}` : '';
        return apiRequest<Task[]>(`/tasks${query}`);
    },

    getCalendar: (start: string, end: string) =>
        apiRequest<Task[]>(`/tasks/calendar?start=${start}&end=${end}`),

    create: (data: CreateTaskData) =>
        apiRequest<Task>('/tasks', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    update: (id: string, data: Partial<Task>) =>
        apiRequest<Task>(`/tasks/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),

    complete: (id: string) =>
        apiRequest<Task>(`/tasks/${id}/complete`, { method: 'POST' }),

    start: (id: string) =>
        apiRequest<Task>(`/tasks/${id}/start`, { method: 'POST' }),

    pause: (id: string) =>
        apiRequest<Task>(`/tasks/${id}/pause`, { method: 'POST' }),

    resume: (id: string) =>
        apiRequest<Task>(`/tasks/${id}/resume`, { method: 'POST' }),

    stop: (id: string) =>
        apiRequest<Task>(`/tasks/${id}/stop`, { method: 'POST' }),
};

// ============================================
// AI CHAT API
// ============================================
export const aiChatApi = {
    sendMessage: (data: { message: string; conversationId?: string; images?: { mimeType: string; data: string }[] }) =>
        apiRequest<{ message: string; conversationId: string }>('/ai/chat', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    getConversations: () =>
        apiRequest<Conversation[]>('/ai/chat/conversations'),

    getHistory: (conversationId: string) =>
        apiRequest<Conversation>(`/ai/chat/history/${conversationId}`),
};

// ============================================
// FLASHCARDS API
// ============================================
export const flashcardsApi = {
    generate: (data: { topic?: string; topicId?: string; numberOfCards?: number; difficulty?: string }) =>
        apiRequest<Flashcard[]>('/ai/flashcards/generate', {
            method: 'POST',
            // Map 'topic' to 'topicTitle' for backend compatibility
            body: JSON.stringify({
                ...data,
                topicTitle: data.topic,
            }),
        }),

    getAll: (topicId?: string) => {
        const query = topicId ? `?topicId=${topicId}` : '';
        return apiRequest<Flashcard[]>(`/ai/flashcards${query}`);
    },

    review: (id: string, quality: number) =>
        apiRequest(`/ai/flashcards/${id}/review`, {
            method: 'PUT',
            body: JSON.stringify({ quality }),
        }),
};

// ============================================
// QUIZ API
// ============================================
export const quizApi = {
    generate: (data: { topic?: string; topicTitle?: string; topicId?: string; numberOfQuestions?: number; difficulty?: string }) =>
        apiRequest<Quiz>('/ai/quiz/generate', {
            method: 'POST',
            // Map 'topic' to 'topicTitle' for backend compatibility
            body: JSON.stringify({
                ...data,
                topicTitle: data.topic || data.topicTitle,
            }),
        }),

    getAll: () => apiRequest<Quiz[]>('/ai/quiz/history'),

    start: (quizId: string) =>
        apiRequest<Quiz>(`/ai/quiz/${quizId}/start`, { method: 'POST' }),

    submit: (quizId: string, answers: { questionId: string; answer: number }[]) =>
        apiRequest<QuizResult>(`/ai/quiz/${quizId}/submit`, {
            method: 'POST',
            body: JSON.stringify({ answers }),
        }),

    getById: (id: string) => apiRequest<Quiz>(`/ai/quiz/${id}`),

    delete: (id: string) => apiRequest<void>(`/ai/quiz/${id}`, { method: 'DELETE' }),

    getStats: () => apiRequest<any>('/ai/quiz/stats'),
};

// ============================================
// MINDMAP API
// ============================================
export const mindmapApi = {
    generate: (data: { topic: string; context?: string }) =>
        apiRequest<MindMap>('/ai/mindmap/generate', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    getAll: () => apiRequest<MindMap[]>('/ai/mindmap'),

    getById: (id: string) => apiRequest<MindMap>(`/ai/mindmap/${id}`),

    save: (data: { topic: string; nodes: any[]; edges?: any[] }) =>
        apiRequest<MindMap>('/ai/mindmap/save', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    delete: (id: string) =>
        apiRequest<void>(`/ai/mindmap/${id}`, { method: 'DELETE' }),
};

// ============================================
// ANALYTICS API
// ============================================
export const analyticsApi = {
    getStats: (period?: string) => {
        const query = period ? `?period=${period}` : '';
        return apiRequest<AnalyticsStats>(`/analytics/stats${query}`);
    },

    getCharts: (days?: number) => {
        const query = days ? `?days=${days}` : '';
        return apiRequest<ChartData>(`/analytics/charts${query}`);
    },
};

// ============================================
// FILES API
// ============================================
export const filesApi = {
    upload: async (file: File) => {
        const token = getAuthToken();
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE}/files/upload`, {
            method: 'POST',
            headers: {
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: formData,
        });

        if (!response.ok) {
            throw new Error('File upload failed');
        }

        return response.json();
    },

    getUrl: (fileId: string) => apiRequest<{ url: string }>(`/files/${fileId}`),
};

// ============================================
// PAYMENT API
// ============================================
export const paymentApi = {
    getPlans: () => apiRequest<Plan[]>('/payment/plans'),

    createOrder: (planId: string) =>
        apiRequest<{ orderId: string; amount: number }>('/payment/create-order', {
            method: 'POST',
            body: JSON.stringify({ planId }),
        }),

    verify: (data: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
        apiRequest('/payment/verify', {
            method: 'POST',
            body: JSON.stringify(data),
        }),
};

// ============================================
// TYPE DEFINITIONS
// ============================================
export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    educationLevel?: string;
    goals?: string[];
    country?: string;
    timezone?: string;
    subscription: {
        plan: 'free' | 'pro' | 'student' | 'elite';
        status: 'active' | 'expired' | 'cancelled';
    };
    gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
    isOAuth?: boolean;
}

export interface UserStats {
    totalSubjects: number;
    totalStudyHours: number;
    tasksCompleted: number;
    currentStreak: number;
}

export interface AIUsage {
    chat: { daily: number; limit: number };
    flashcards: { daily: number; limit: number };
    quizzes: { daily: number; limit: number };
}

export interface Course {
    _id: string;
    title: string;
    description?: string;
    progress: number;
    totalStudyTime: number;
    subjects: Subject[];
}

export interface Subject {
    _id: string;
    name: string;
    color?: string;
    chapters: Chapter[];
}

export interface Chapter {
    _id: string;
    title: string;
    topics: Topic[];
}

export interface Topic {
    _id: string;
    title: string;
    completed: boolean;
    attachedFiles?: { filename: string; storagePath: string }[];
}

export interface Task {
    _id: string;
    title: string;
    dueDate: string;
    priority: 'low' | 'medium' | 'high';
    status: 'pending' | 'in_progress' | 'completed';
    estimatedMinutes?: number;
    actualTimeSpent?: number;
    courseId?: string;
    subjectName?: string;
}

export interface CreateTaskData {
    title: string;
    dueDate: string;
    priority?: 'low' | 'medium' | 'high';
    estimatedMinutes?: number;
    courseId?: string;
    chapterId?: string;
}

export interface Conversation {
    _id: string;
    title: string;
    lastMessagePreview?: string;
    messages: { role: 'user' | 'model'; content: string }[];
}

export interface Flashcard {
    _id: string;
    front: string;
    back: string;
    difficulty: 'easy' | 'medium' | 'hard';
    masteryLevel: 'new' | 'learning' | 'reviewing' | 'mastered';
}

export interface Quiz {
    _id: string;
    title: string;
    difficulty: string;
    questionCount: number;
    timeLimit: number;
    status: 'not_started' | 'in_progress' | 'completed';
    questions: QuizQuestion[];
}

export interface QuizQuestion {
    _id: string;
    question: string;
    options: string[];
    correctAnswer?: number;
    userAnswer?: number;
    isCorrect?: boolean;
    explanation?: string;
}

export interface QuizResult {
    score: number;
    correctAnswers: number;
    questionCount: number;
    questions: QuizQuestion[];
}

export interface MindMap {
    _id: string;
    topic: string;
    data: object;
    createdAt: string;
}

export interface AnalyticsStats {
    totalStudyHours: number;
    tasksCompleted: number;
    completionRate: number;
    currentStreak: number;
    achievements?: { id: string; title: string; description: string; icon: string; earnedAt: string }[];
}

export interface ChartData {
    studyTime: { date: string; hours: number }[];
    subjectPerformance: { subject: string; score: number }[];
}

export interface Plan {
    id: string;
    name: string;
    price: number;
    features: string[];
}

// Default export with all APIs
const api = {
    auth: authApi,
    user: userApi,
    courses: coursesApi,
    tasks: tasksApi,
    aiChat: aiChatApi,
    flashcards: flashcardsApi,
    quiz: quizApi,
    mindmap: mindmapApi,
    analytics: analyticsApi,
    files: filesApi,
    payment: paymentApi,

    // Shorthand methods for common operations
    getCourses: () => coursesApi.getAll(),
    getCourseDetails: (id: string) => coursesApi.getById(id),
    getTasks: (params?: { status?: string; priority?: string }) => tasksApi.getAll(params),
    createTask: (data: CreateTaskData) => tasksApi.create(data),
    updateTask: (id: string, data: Partial<Task>) => tasksApi.update(id, data),
    startTask: (id: string) => tasksApi.start(id),
    pauseTask: (id: string) => tasksApi.pause(id),
    stopTask: (id: string) => tasksApi.stop(id),
    getUserStats: () => userApi.getStats(),
    googleLogin: (code: string) => authApi.googleLogin(code),
};

export { api };
export default api;

