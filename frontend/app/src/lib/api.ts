/**
 * Gradia API Client
 * Central HTTP client for communicating with the backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

interface ApiOptions extends RequestInit {
    skipAuth?: boolean;
}

interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    errors?: Array<{ msg: string; path?: string }>;
}

/**
 * Core API client — wraps fetch with auth headers and error handling.
 */
export async function apiClient<T = unknown>(
    endpoint: string,
    options: ApiOptions = {}
): Promise<ApiResponse<T>> {
    const { skipAuth = false, headers: customHeaders, ...fetchOptions } = options;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((customHeaders as Record<string, string>) || {}),
    };

    // Attach JWT token if available
    if (!skipAuth) {
        const token = localStorage.getItem('gradia_token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...fetchOptions,
            headers,
        });

        const data = await response.json();

        // Handle 401 — token expired or invalid
        if (response.status === 401) {
            localStorage.removeItem('gradia_token');
            localStorage.removeItem('gradia_user');
            // Only redirect if we're not already on an auth page
            if (
                !window.location.pathname.includes('/login') &&
                !window.location.pathname.includes('/register')
            ) {
                window.location.href = '/login';
            }
            return { success: false, error: data.error || 'Session expired. Please log in again.' };
        }

        if (!response.ok) {
            return {
                success: false,
                error: data.error || data.message || `Request failed (${response.status})`,
                errors: data.errors,
            };
        }

        // Backend wraps all responses in { success, data: {...}, error, ... }
        // Extract the inner `data` field so consumers get the actual payload
        return { success: true, data: (data.data !== undefined ? data.data : data) as T };
    } catch (error) {
        console.error('API Error:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Network error. Please check your connection.',
        };
    }
}

// ==========================================
// Auth API
// ==========================================

export interface LoginResponse {
    token: string;
    user: UserData;
}

export interface UserData {
    _id: string;
    name: string;
    email: string;
    role: string;
    educationLevel?: string;
    goals?: string[];
    subscription?: {
        plan: string;
        status: string;
        startDate?: string;
        endDate?: string;
    };
    streaks?: {
        current: number;
        longest: number;
        lastActiveAt?: string;
    };
    profilePicture?: string;
    onboardingCompleted?: boolean;
}

export const authApi = {
    login: (email: string, password: string) =>
        apiClient<LoginResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
            skipAuth: true,
        }),

    register: (name: string, email: string, password: string) =>
        apiClient<LoginResponse>('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
            skipAuth: true,
        }),

    googleAuth: (code: string, googleId: string, email: string, name: string, profilePicture?: string) => {
        const body = code
            ? { code }
            : { googleId, email, name, profilePicture };
        return apiClient<LoginResponse>('/auth/google', {
            method: 'POST',
            body: JSON.stringify(body),
            skipAuth: true,
        });
    },

    me: () => apiClient<UserData>('/auth/me'),

    logout: () =>
        apiClient('/auth/logout', { method: 'POST' }),

    updateProfile: (data: Partial<Pick<UserData, 'name' | 'educationLevel' | 'goals'>>) =>
        apiClient<UserData>('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(data),
        }),
};

// ==========================================
// Courses API
// ==========================================

export const coursesApi = {
    getAll: (archived = false) =>
        apiClient(`/courses${archived ? '?archived=true' : ''}`),

    getById: (id: string) => apiClient(`/courses/${id}`),

    create: (data: { title: string; description?: string; category?: string; level?: string }) =>
        apiClient('/courses', { method: 'POST', body: JSON.stringify(data) }),

    update: (id: string, data: Record<string, unknown>) =>
        apiClient(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

    delete: (id: string) =>
        apiClient(`/courses/${id}`, { method: 'DELETE' }),
};

// ==========================================
// AI Chat API
// ==========================================

export const aiChatApi = {
    sendMessage: (message: string, conversationId?: string, context?: string) =>
        apiClient('/ai/chat', {
            method: 'POST',
            body: JSON.stringify({ message, conversationId, context }),
        }),

    getConversations: () => apiClient('/ai/chat/conversations'),

    getHistory: (id: string) => apiClient(`/ai/chat/history/${id}`),
};

// ==========================================
// Flashcards API
// ==========================================

export const flashcardsApi = {
    generate: (topicId: string, numberOfCards?: number, difficulty?: string) =>
        apiClient('/ai/flashcards/generate', {
            method: 'POST',
            body: JSON.stringify({ topicId, numberOfCards, difficulty }),
        }),

    getAll: (topicId?: string) =>
        apiClient(`/ai/flashcards${topicId ? `?topicId=${topicId}` : ''}`),

    review: (id: string, quality: number) =>
        apiClient(`/ai/flashcards/${id}/review`, {
            method: 'PUT',
            body: JSON.stringify({ quality }),
        }),
};

// ==========================================
// Quiz API
// ==========================================

export const quizApi = {
    generate: (topicId: string, numberOfQuestions?: number, difficulty?: string) =>
        apiClient('/ai/quiz/generate', {
            method: 'POST',
            body: JSON.stringify({ topicId, numberOfQuestions, difficulty }),
        }),

    getById: (id: string) => apiClient(`/ai/quiz/${id}`),

    start: (id: string) =>
        apiClient(`/ai/quiz/${id}/start`, { method: 'POST' }),

    submit: (id: string, answers: Array<{ questionId: string; answer: number }>) =>
        apiClient(`/ai/quiz/${id}/submit`, {
            method: 'POST',
            body: JSON.stringify({ answers }),
        }),
};

// ==========================================
// Tasks API
// ==========================================

export const tasksApi = {
    getAll: (params?: { status?: string; priority?: string }) => {
        const query = new URLSearchParams(params as Record<string, string>).toString();
        return apiClient(`/tasks${query ? `?${query}` : ''}`);
    },

    getCalendar: (start: string, end: string) =>
        apiClient(`/tasks/calendar?start=${start}&end=${end}`),

    create: (data: { title: string; dueDate?: string; priority?: string; courseId?: string }) =>
        apiClient('/tasks', { method: 'POST', body: JSON.stringify(data) }),

    complete: (id: string, actualDuration?: number) =>
        apiClient(`/tasks/${id}/complete`, {
            method: 'POST',
            body: JSON.stringify({ actualDuration }),
        }),
};

// ==========================================
// Analytics API
// ==========================================

export const analyticsApi = {
    getStats: (period = '7d') => apiClient(`/analytics/stats?period=${period}`),
    getCharts: (days = 7) => apiClient(`/analytics/charts?days=${days}`),
    getUsage: () => apiClient('/analytics/usage'),
};
