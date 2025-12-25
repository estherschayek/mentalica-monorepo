import axios from 'axios';

// קריאת משתני סביבה מקובץ .env
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/admin/v1';
// Increased timeout for local development where DB connection might take longer
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000; // 30 seconds instead of 10
const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || 'access_token';
const RETRY_ATTEMPTS = parseInt(import.meta.env.VITE_API_RETRY_ATTEMPTS) || 3;

// בדיקת משתני סביבה נדרשים
if (!import.meta.env.VITE_API_BASE_URL) {
  console.warn('⚠️ VITE_API_BASE_URL is not defined in .env file, using default');
}

if (import.meta.env.VITE_ENABLE_DEBUG === 'true') {
  console.log('🔗 API Service initialized with:', {
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    tokenKey: TOKEN_KEY,
    retryAttempts: RETRY_ATTEMPTS
  });
}

// יצירת instance של axios עם הגדרות מ-.env
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

// פונקציה לקבלת הטוקן מ-sessionStorage
const getToken = () => sessionStorage.getItem(TOKEN_KEY);

// פונקציה לבדיקת טוקן תקף
const isTokenValid = () => {
  const token = getToken();
  return token && token.length > 0;
};

// פונקציה לניקוי הטוקן והחזרה לדף ההתחברות
const clearTokenAndRedirect = (navigate) => {
  sessionStorage.removeItem(TOKEN_KEY);
  if (navigate) {
    navigate('/');
  }
};

// Interceptor לבקשות - הוספת טוקן אוטומטית
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers[TOKEN_KEY] = token;
    }
    
    // לוג בדיבאג mode
    if (import.meta.env.VITE_ENABLE_DEBUG === 'true') {
      console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    return config;
  },
  (error) => {
    if (import.meta.env.VITE_ENABLE_DEBUG === 'true') {
      console.error('🔴 Request Error:', error);
    }
    return Promise.reject(error);
  }
);

// Interceptor לתשובות - טיפול בשגיאות אוטומטי
api.interceptors.response.use(
  (response) => {
    // לוג בדיבאג mode
    if (import.meta.env.VITE_ENABLE_DEBUG === 'true') {
      console.log(`✅ API Response: ${response.status} from ${response.config.url}`);
    }
    return response;
  },
  (error) => {
    // טיפול בשגיאת אימות
    if (error.response?.status === 401) {
      console.warn('🔐 Unauthorized access - clearing token');
      sessionStorage.removeItem(TOKEN_KEY);
      
      // אם יש navigate, הפנה לדף התחברות
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    
    if (import.meta.env.VITE_ENABLE_DEBUG === 'true') {
      console.error('🔴 API Error:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        url: error.config?.url
      });
    }
    
    return Promise.reject(error);
  }
);

// פונקציות API כלליות
export const apiService = {
  // GET - קבלת כל הרשומות
  getAll: async (endpoint, navigate) => {
    try {
      if (!isTokenValid()) {
        clearTokenAndRedirect(navigate);
        return [];
      }
      
      // Ensure endpoint starts with / if baseURL is relative
      const fullUrl = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      const requestUrl = `${API_BASE_URL}${fullUrl}`;
      
      if (import.meta.env.VITE_ENABLE_DEBUG === 'true') {
        console.log(`🔍 Making request to: ${requestUrl}`);
        console.log(`🔍 Full axios URL will be: ${api.defaults.baseURL}${fullUrl}`);
      }
      
      const response = await api.get(fullUrl);
      return response.data.data || response.data;
    } catch (error) {
      console.error(`שגיאה בקבלת נתונים מ-${endpoint}:`, error);
      console.error('Request URL:', error.config?.url);
      console.error('Base URL:', API_BASE_URL);
      console.error('Full URL:', error.config?.baseURL + error.config?.url);
      if (error.response?.status === 401) {
        clearTokenAndRedirect(navigate);
      }
      throw new Error(error.response?.data?.message || error.message || 'שגיאה בקבלת הנתונים');
    }
  },

  // GET - קבלת רשומה לפי ID
  getById: async (endpoint, id, navigate) => {
    try {
      if (!isTokenValid()) {
        clearTokenAndRedirect(navigate);
        return null;
      }

      const response = await api.get(`${endpoint}/${id}`);
      return response.data.data || response.data;
    } catch (error) {
      console.error(`שגיאה בקבלת נתונים מ-${endpoint}/${id}:`, error);
      if (error.response?.status === 401) {
        clearTokenAndRedirect(navigate);
      }
      throw new Error(error.response?.data?.message || 'שגיאה בקבלת הנתונים');
    }
  },

  // POST - יצירת רשומה חדשה
  create: async (endpoint, data, navigate) => {
    try {
      if (!isTokenValid()) {
        clearTokenAndRedirect(navigate);
        return null;
      }

      const response = await api.post(endpoint, data);
      return response.data.data || response.data;
    } catch (error) {
      console.error(`שגיאה ביצירת נתונים ב-${endpoint}:`, error);
      if (error.response?.status === 401) {
        clearTokenAndRedirect(navigate);
      }
      throw new Error(error.response?.data?.message || 'שגיאה ביצירת הנתונים');
    }
  },

  // PUT - עדכון רשומה
  update: async (endpoint, id, data, navigate) => {
    try {
      if (!isTokenValid()) {
        clearTokenAndRedirect(navigate);
        return null;
      }

      const response = await api.put(`${endpoint}/${id}`, data);
      return response.data.data || response.data;
    } catch (error) {
      console.error(`שגיאה בעדכון נתונים ב-${endpoint}/${id}:`, error);
      if (error.response?.status === 401) {
        clearTokenAndRedirect(navigate);
      }
      throw new Error(error.response?.data?.message || 'שגיאה בעדכון הנתונים');
    }
  },

  // DELETE - מחיקת רשומה
  delete: async (endpoint, id, navigate) => {
    try {
      if (!isTokenValid()) {
        clearTokenAndRedirect(navigate);
        return false;
      }

      await api.delete(`${endpoint}/${id}`);
      return true;
    } catch (error) {
      console.error(`שגיאה במחיקת נתונים ב-${endpoint}/${id}:`, error);
      if (error.response?.status === 401) {
        clearTokenAndRedirect(navigate);
      }
      throw new Error(error.response?.data?.message || 'שגיאה במחיקת הנתונים');
    }
  },

  // בדיקת בריאות השרת
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }
};

// פונקציה להתחברות (עם אפשרות להרחבה בעתיד)
export const login = async (credentials) => {
  try {
    // לוגיקת התחברות דמי - ניתן להחליף ב-API אמיתי
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      const fakeToken = `${import.meta.env.VITE_APP_NAME || 'mentalica'}-admin-token-${Date.now()}`;
      sessionStorage.setItem(TOKEN_KEY, fakeToken);
      return { success: true, token: fakeToken };
    }
    throw new Error('שם משתמש או סיסמה לא נכונים');
  } catch (error) {
    throw new Error(error.message || 'שגיאה בהתחברות');
  }
};

// פונקציה להתנתקות
export const logout = (navigate) => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    if (navigate) {
      navigate('/');
    }
    
    if (import.meta.env.VITE_ENABLE_DEBUG === 'true') {
      console.log('🚪 User logged out successfully');
    }
  } catch (error) {
    console.error('שגיאה בהתנתקות:', error);
  }
};


// פונקציות עזר נוספות
export const apiUtils = {
  isTokenValid,
  clearTokenAndRedirect,
  getToken,
  getApiConfig: () => ({
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    tokenKey: TOKEN_KEY,
    environment: import.meta.env.VITE_ENVIRONMENT
  })
};

export default api;