export const API_BASE_URL = import.meta.env.DEV
  ? '/api/v1'
  : 'https://hvac-backend.azurewebsites.net/api/v1';

class ApiService {
  getAuthHeaders() {
    const token = localStorage.getItem('access_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 && endpoint !== '/auth/login'
            && config.headers.Authorization === this.getAuthHeaders().Authorization) {
          localStorage.removeItem('access_token');
          window.location.replace('/login?next=' + encodeURIComponent(window.location.pathname));
        }
        throw new Error(data.message || data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async register(email, password) {
    return this.request('/users/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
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
