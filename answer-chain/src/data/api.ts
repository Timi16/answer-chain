// api.ts - Centralized API service for all backend endpoints

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

// Valid categories
const VALID_CATEGORIES = [
  'Mathematics',
  'Physics',
  'Computer Science',
  'Chemistry',
  'Biology',
  'Engineering',
  'Medicine',
  'Social Sciences',
] as const;

export type Category = typeof VALID_CATEGORIES[number];

// Helper to capitalize category properly
function formatCategory(category: string): string {
  if (!category) return '';
  return category
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Types
export interface Question {
  id: string;
  title: string;
  details: string;
  category: string;
  tags: string[];
  bounty?: number;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  isClosed?: boolean;
  acceptedCommentId?: string;
}

export interface Comment {
  id: string;
  content: string;
  questionId: string;
  authorId: string;
  parentCommentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionPayload {
  title: string;
  details: string;
  category: string;
  tags: string[];
  bounty?: number;
  createdBy?: string;
}

export interface UpdateQuestionPayload {
  title?: string;
  details?: string;
  category?: string;
  tags?: string[];
}

export interface CreateCommentPayload {
  content: string;
  parentCommentId?: string;
}

export interface UpdateCommentPayload {
  content: string;
}

export interface QuestionFilters {
  q?: string;
  category?: string;
  tags?: string;
  sort?: 'bounty' | 'recent' | 'popular';
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Helper function for API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const token = localStorage.getItem('authToken');
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      
      try {
        const errorData = await response.json();
        console.error('API Error Details:', errorData);
        
        if (errorData.error && typeof errorData.error === 'object') {
          errorMessage = JSON.stringify(errorData.error);
        } else {
          errorMessage = errorData.message || errorData.error || errorMessage;
        }
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return null as T;
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

// Questions API
export const questionsApi = {
  create: async (payload: CreateQuestionPayload): Promise<Question> => {
    const userId = localStorage.getItem('userId');
    const createdBy = payload.createdBy || userId;

    // FIX THE CATEGORY
    const formattedCategory = formatCategory(payload.category);
    
    if (!VALID_CATEGORIES.includes(formattedCategory as Category)) {
      throw new Error(
        `Invalid category: "${payload.category}". Must be one of: ${VALID_CATEGORIES.join(', ')}`
      );
    }

    const finalPayload: any = {
      ...payload,
      category: formattedCategory, // Use formatted category
    };

    if (createdBy) {
      finalPayload.createdBy = createdBy;
    }

    console.log('Creating question with payload:', finalPayload);

    return apiCall<Question>('/questions', {
      method: 'POST',
      body: JSON.stringify(finalPayload),
    });
  },

  list: async (filters: QuestionFilters = {}): Promise<PaginatedResponse<Question>> => {
    const params = new URLSearchParams();
    
    if (filters.q) params.append('q', filters.q);
    if (filters.category) params.append('category', filters.category);
    if (filters.tags) params.append('tags', filters.tags);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString();
    const endpoint = queryString ? `/questions?${queryString}` : '/questions';
    
    return apiCall<PaginatedResponse<Question>>(endpoint, {
      method: 'GET',
    });
  },

  getById: async (questionId: string): Promise<Question> => {
    return apiCall<Question>(`/questions/${questionId}`, {
      method: 'GET',
    });
  },

  update: async (
    questionId: string,
    payload: UpdateQuestionPayload
  ): Promise<Question> => {
    return apiCall<Question>(`/questions/${questionId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  setBounty: async (questionId: string, bounty: number): Promise<Question> => {
    return apiCall<Question>(`/questions/${questionId}/bounty`, {
      method: 'POST',
      body: JSON.stringify({ bounty }),
    });
  },

  acceptAnswer: async (
    questionId: string,
    commentId: string
  ): Promise<Question> => {
    return apiCall<Question>(`/questions/${questionId}/accept/${commentId}`, {
      method: 'PATCH',
    });
  },

  delete: async (questionId: string): Promise<void> => {
    return apiCall<void>(`/questions/${questionId}`, {
      method: 'DELETE',
    });
  },
};

// Comments API
export const commentsApi = {
  create: async (
    questionId: string,
    payload: CreateCommentPayload
  ): Promise<Comment> => {
    return apiCall<Comment>(`/questions/${questionId}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  list: async (questionId: string): Promise<Comment[]> => {
    return apiCall<Comment[]>(`/questions/${questionId}/comments`, {
      method: 'GET',
    });
  },

  update: async (
    commentId: string,
    payload: UpdateCommentPayload
  ): Promise<Comment> => {
    return apiCall<Comment>(`/comments/${commentId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  delete: async (commentId: string): Promise<void> => {
    return apiCall<void>(`/comments/${commentId}`, {
      method: 'DELETE',
    });
  },
};

const api = {
  questions: questionsApi,
  comments: commentsApi,
};

export default api;