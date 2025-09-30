// auth.ts - Authentication utilities

export interface User {
  id: string;
  email?: string;
  name?: string;
  // Add other user properties as needed
}

// Storage keys
const AUTH_TOKEN_KEY = 'authToken';
const USER_ID_KEY = 'userId';
const USER_DATA_KEY = 'userData';

// Auth utilities
export const auth = {
  // Set authentication data
  setAuth: (token: string, userId: string, userData?: User) => {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(USER_ID_KEY, userId);
    if (userData) {
      localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    }
  },

  // Get auth token
  getToken: (): string | null => {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  },

  // Get user ID
  getUserId: (): string | null => {
    return localStorage.getItem(USER_ID_KEY);
  },

  // Get full user data
  getUserData: (): User | null => {
    const userData = localStorage.getItem(USER_DATA_KEY);
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch {
        return null;
      }
    }
    return null;
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(AUTH_TOKEN_KEY);
  },

  // Clear all auth data
  logout: () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_ID_KEY);
    localStorage.removeItem(USER_DATA_KEY);
  },

  // Set user ID only (for testing or when you already have the ID)
  setUserId: (userId: string) => {
    localStorage.setItem(USER_ID_KEY, userId);
  },
};

export default auth;