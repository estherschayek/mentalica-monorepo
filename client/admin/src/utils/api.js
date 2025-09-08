import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// יצירת instance של axios עם הגדרות בסיסיות
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// פונקציה לקבלת הטוקן
const getToken = () => sessionStorage.getItem('access_token');

// פונקציה לבדיקת טוקן תקף
const isTokenValid = () => {
  const token = getToken();
  return token && token.length > 0;
};

// פונקציה לניקוי הטוקן והחזרה לדף ההתחברות
const clearTokenAndRedirect = (navigate) => {
  sessionStorage.removeItem('access_token');
  navigate('/');
};

// Interceptor לבקשות - הוספת טוקן אוטומטית
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers['access_token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor לתשובות - טיפול בשגיאות אוטומטי
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // אם הטוקן לא תקף, נקה אותו
      sessionStorage.removeItem('access_token');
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
      
      const response = await api.get(endpoint);
      return response.data.data || response.data;
    } catch (error) {
      console.error(`שגיאה בקבלת נתונים מ-${endpoint}:`, error);
      if (error.response?.status === 401) {
        clearTokenAndRedirect(navigate);
      }
      throw new Error(error.response?.data?.message || 'שגיאה בקבלת הנתונים');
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
};

// פונקציה להתחברות
export const login = async (credentials) => {
  try {
    // זה דמי כי אין לנו endpoint להתחברות בקוד שנתת
    // פשוט שומרים טוקן מזויף לצורך הדגמה
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      const fakeToken = 'fake-admin-token-' + Date.now();
      sessionStorage.setItem('access_token', fakeToken);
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
    sessionStorage.removeItem('access_token');
    navigate('/');
  } catch (error) {
    console.error('שגיאה בהתנתקות:', error);
  }
};

export default api;