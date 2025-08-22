import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './supabase/info';

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-115c2a4b`;

// Helper function to get auth headers
async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }
  
  return headers;
}

// Auth functions
export const auth = {
  signUp: async (email: string, password: string, name: string) => {
    const response = await fetch(`${API_BASE_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
      },
      body: JSON.stringify({ email, password, name }),
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Signup failed');
    }
    
    return data;
  },

  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      throw new Error(error.message);
    }
    
    return data;
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  },

  getSession: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  getUser: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }
};

// Profile functions
export const profile = {
  get: async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/profile`, {
      headers,
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch profile');
    }
    
    return data.profile;
  }
};

// Diary functions
export const diary = {
  save: async (originalText: string, correctedText: string, corrections: any[], date: string) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/diary`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        originalText,
        correctedText,
        corrections,
        date,
      }),
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to save diary');
    }
    
    return data.diary;
  },

  getAll: async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/diaries`, {
      headers,
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch diaries');
    }
    
    return data.diaries;
  }
};

// AI correction function
export const ai = {
  correct: async (text: string) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/correct`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ text }),
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to correct text');
    }
    
    return data;
  }
};

// Vocabulary functions
export const vocabulary = {
  add: async (word: string, meaning: string, example: string, type: string) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/vocabulary`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        word,
        meaning,
        example,
        type,
      }),
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to add vocabulary');
    }
    
    return data.vocabulary;
  },

  getAll: async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/vocabulary`, {
      headers,
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch vocabulary');
    }
    
    return data.vocabulary;
  }
};

// Topic suggestion function
export const topic = {
  getTodaysTopic: async () => {
    const response = await fetch(`${API_BASE_URL}/topic`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch topic');
    }
    
    return data.topic;
  }
};