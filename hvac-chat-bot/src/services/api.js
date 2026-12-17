import { supabase } from './auth';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

class ApiService {
  async request(endpoint, options = {}) {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) throw new Error('Please sign in again.');
    const response = await fetch(API_BASE_URL + endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
        Authorization: 'Bearer ' + session.access_token,
      },
    });
    // Never retry a paid request or sign out a newer session on a late response.
    const { data: { session: current } } = await supabase.auth.getSession();
    if (current?.user.id !== session.user.id) throw new Error('Account changed.');
    if (response.status === 401 && current.access_token === session.access_token) {
      await supabase.auth.signOut({ scope: 'local' });
      throw new Error('Please sign in again.');
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || data.error || 'Request failed');
    return data;
  }

  // Chat endpoints
  async askQuestion(question, sessionId = null, topK = 6) {
    return this.request('/ask', {
      method: 'POST',
      body: JSON.stringify({ 
        question, 
        session_id: sessionId,
        top_k: topK 
      }),
    });
  }

  async getChatSessions() {
    return this.request('/sessions', {
      method: 'GET',
    });
  }

  async getSessionMessages(sessionId) {
    return this.request(`/sessions/${sessionId}/messages`, {
      method: 'GET',
    });
  }

  async deleteSession(sessionId) {
    return this.request(`/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }
}

export default new ApiService();
