// API Service - handles server communication

import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/trainer',
  timeout: 10000,
  withCredentials: true, // חשוב! כדי שה-cookie של ה-JWT יישלח
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Flow services
export const flowService = {
  // Save new flow
  async saveFlow(flowData) {
    try {
      debugger;
      console.log('Saving flow data to server:', flowData);
      const response = await api.post('/flows', flowData);
      return {
        message: response.data.message,
        data: response.data.data
      }
    } catch (error) {
      console.error('Error saving flow:', error);
      throw new Error(error.response?.data?.error || 'Error saving flow');
    }
  },

  // Update existing flow
  async updateFlow(flowId, flowData) {
    try {
      debugger;
      console.log(`Updating flow ${flowId} with data:`, flowData);
      console.log('Payload actions being sent to server:', flowData.actions);
      const response = await api.put(`/flows/${flowId}`, flowData);
      return {
        message: response.data.message,
        data: response.data.data
      }
    } catch (error) {
      console.error('Error updating flow:', error);
      throw new Error(error.response?.data?.error || 'Error updating flow');
    }
  },

  // Get flow by ID
  async getFlow(flowId) {
    try {
      const response = await api.get(`/flows/${flowId}`);
      return {
        message: response.data.message,
        data: response.data.data
      };
    } catch (error) {
      console.error('Error fetching flow:', error);
      throw new Error(error.response?.data?.error || 'Error loading flow');
    }
  },

  // Server health check
  async healthCheck() {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Server connection error:', error);
      throw new Error('Unable to connect to server');
    }
  },

  // Flow structure validation
  async validateFlow(flowData) {
    try {
      const response = await api.post('/flows/validate', flowData);
      return response.data;
    } catch (error) {
      console.error('Validation error:', error);
      throw new Error(error.response?.data?.error || 'Flow validation error');
    }
  },

  // Search flows with filters
  async searchFlows(params) {
    try {
      const response = await api.post('/flows/search', params);
      return response.data;
    } catch (error) {
      console.error('Error searching flows:', error);
      throw new Error(error.response?.data?.error || 'Error searching flows');
    }
  },

  // Get current user's flows
  async getUserFlows() {
    try {
      const response = await api.get('/flows/user');
      return response.data;
    } catch (error) {
      console.error('Error fetching user flows:', error);
      throw new Error(error.response?.data?.error || 'Error loading user conversations');
    }
  }

  ,

  // Search conversations (server endpoint: POST /conversations/search)
  async searchConversations(params) {
    try {
      const response = await api.post('/conversations/search', params);
      return response.data;
    } catch (error) {
      console.error('Error searching conversations:', error);
      throw new Error(error.response?.data?.error || 'Error searching conversations');
    }
  },

    // Get form data for flow link and flow creation (topics, subTopics, genders, ages)
    async getFlowLinkFormData() {
      console.log('GET FORM DATA: Fetching flow form data');
      try {
        const response = await api.get('/form-data/flow-route-form-data');
        console.log('GET FORM DATA: Response:', response.data);
        return response.data;
      } catch (error) {
        console.error('GET FORM DATA ERROR:', error.response?.data || error.message);
        throw new Error(error.response?.data?.message || error.message || 'Failed to fetch form data');
      }
    },
  
};

export default api; 