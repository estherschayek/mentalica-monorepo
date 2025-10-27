import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/trainer',
  timeout: 100000,
  withCredentials: true, // Send cookies automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  // Request one-time password (OTP) via email
  async sendOtp(email) {
    console.log('SEND OTP: Sending OTP for email:', email);
    try {
      const response = await api.post('/otp/send', { email });
      console.log('SEND OTP: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('SEND OTP ERROR:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || error.message || 'Failed to send OTP');
    }
  },

  // Verify OTP and log in
  async verifyOtp(email, code) {
    console.log('VERIFY OTP: Verifying OTP for email:', email, 'with code:', code);
    try {
      const response = await api.post('/otp/verify', { email, code });
      console.log('VERIFY OTP: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('VERIFY OTP ERROR:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || error.message || 'OTP verification failed');
    }
  },

  // Log in with email and password
  async loginWithPassword(email, password) {
    console.log('LOGIN: Logging in with email:', email);
    try {
      const response = await api.post('/auth/login-therapist', { email, password });
      console.log('LOGIN: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('LOGIN ERROR:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || error.message || 'Login failed');
    }
  },

  // Log out user
  async logout() {
    console.log('LOGOUT: Logging out user');
    try {
      const response = await api.post('/auth/logout');
      console.log('LOGOUT: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('LOGOUT ERROR:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || error.message || 'Logout failed');
    }
  },

  // Check if user is authenticated (based on cookies)
  async checkAuth() {
    console.log('CHECK AUTH: Checking authentication status');
    try {
      const response = await api.get('/auth/me');
      console.log('CHECK AUTH: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('CHECK AUTH ERROR:', error.response?.data || error.message);
      // If not authenticated, just return not authenticated
      return { success: false, authenticated: false };
    }
  },

  // Register new user
  async register(data) {
    console.log('REGISTER: Registering user with data:', data);
    try {
      const response = await api.post('/auth/register', data);
      console.log('REGISTER: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('REGISTER ERROR:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || error.message || 'Registration failed');
    }
  },
  // Update user profile
  async updateProfile(data) {
    console.log('UPDATE PROFILE: Updating user profile with data:', data);
    try {
      const response = await api.put('/auth/profile', data);
      console.log('UPDATE PROFILE: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('UPDATE PROFILE ERROR:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || error.message || 'Profile update failed');
    }
  },

  // Get form data for profile update
  async getProfileFormData() {
    console.log('GET FORM DATA: Fetching profile form data');
    try {
      const response = await api.get('/form-data/profile-form-data');
      console.log('GET FORM DATA: Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('GET FORM DATA ERROR:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch form data');
    }
  },
};

export default api;