import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  withCredentials: true, // Send cookies automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  // Request one-time password (OTP) via email
  async sendOtp(email) {
    try {
      // Send OTP code to email
      const response = await api.post('/otp/send', { email });
      return response.data;
    } catch (error) {
      console.error('SEND OTP ERROR:', error.response?.data);
      throw new Error(error.response?.data?.message || error.message || 'Failed to send OTP');
    }
  },

  // Verify OTP and log in
  async verifyOtp(email, code) {
    try {
      // Verify OTP code
      const response = await api.post('/otp/verify', { email, code });
      return response.data;
    } catch (error) {
      console.error('VERIFY OTP ERROR:', error.response?.data);
      throw new Error(error.response?.data?.message || error.message || 'OTP verification failed');
    }
  },

  // Log in with email and password
  async loginWithPassword(email, password) {
    try {
      // Login with password
      const response = await api.post('/auth/login-therapist', { email, password });
      return response.data;
    } catch (error) {
      console.error('LOGIN ERROR:', error.response?.data);
      throw new Error(error.response?.data?.message || error.message || 'Login failed');
    }
  },

  // Log out user
  async logout() {
    try {
      const response = await api.post('/auth/logout');
      return response.data;
    } catch (error) {
      console.error('LOGOUT ERROR:', error.response?.data);
      throw new Error(error.response?.data?.message || error.message || 'Logout failed');
    }
  },

  // Check if user is authenticated (based on cookies)
  async checkAuth() {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      // If not authenticated, just return not authenticated
      return { success: false, authenticated: false };
    }
  },

  // Register new user
  async register(data) {
    try {
      // Register
      const response = await api.post('/auth/register', data);
      return response.data;
    } catch (error) {
      console.error('REGISTER ERROR:', error.response?.data);
      throw new Error(error.response?.data?.message || error.message || 'Registration failed');
    }
  }
};

export default api; 