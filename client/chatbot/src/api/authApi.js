import axios from "axios";

// Use absolute path to avoid issues when client is served from /chatbot/ subdirectory
const API_ROOT =
  import.meta.env.VITE_CHATBOT_API_URL || "/api/chatbot";

// helper אחיד (כמו שיש לך)
const unwrap = async (promise) => {
  try {
    const { data } = await promise;
    return data;
  } catch (err) {
    const status = err?.response?.status;
    const data = err?.response?.data;

    return {
      success: false,
      status,
      ...data,
      error: data?.error || err?.message || "Request failed",
    };
  }
};

// ======================
// AUTH / USER
// ======================

// 1️⃣ זיהוי לפי UUID (או משתמש חדש)
export const initAuth = async (uuid) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/init`, { uuid })
  );
};

export const identifyUUID = async (uuid) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/identify-uuid`, { uuid })
  );
};

// 2️⃣ יצירת UUID חדש
export const generateUUID = async (payload = {}) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/generate-uuid`, payload)
  );
};

// 3️⃣ שליחת UUID למייל
export const sendUUIDByEmail = async ({ email, uuid }) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/send-uuid`, {
      email,
      uuid,
    })
  );
};

// 4️⃣ התחברות עם UUID קיים
export const loginWithUUID = async (uuid) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/login-with-uuid`, { uuid })
  );
};

// 5️⃣ השלמת פרופיל (כינוי / מגדר / שנת לידה / שפה)
export const completeProfile = async (payload) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/complete-profile`, payload)
  );
};

// 6️⃣ עדכון פרופיל (חלון קופץ)
export const updateProfile = async (payload) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/update-profile`, payload)
  );
};

// עדכון הצהרת משתמש
export const updateUserDeclaration = async (payload) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/update-user-declaration`, payload)
  )
}

// 7️⃣ קבלת פרופיל
export const getProfile = async (uuid) => {
  return unwrap(
    axios.post(`${API_ROOT}/auth/get-profile`, { uuid })
  );
};

// ======================
// ORGANIZATIONS & CHATBOT INITIALIZE
// ======================

// Get all organizations
export const getOrganizations = async () => {
  return unwrap(
    axios.get(`${API_ROOT}/organizations`)
  );
};

// Get chatbot initialize data by organization ID
export const getChatBotInitializeByOrganization = async (organizationId) => {
  return unwrap(
    axios.get(`${API_ROOT}/form-data/chatbot-initialize/organization/${organizationId}`)
  );
};

// Get topics
export const getTopics = async () => {
  return unwrap(
    axios.get(`${API_ROOT}/form-data/flow-route-form-data`).then(res => {
      // Extract topics from the response
      if (res.success && res.data) {
        console.log("🔵 Topics response:", res.data);
        return { success: true, data: res.data };
      }
      return res;
    })
  );
};

export const getLanguagesGendersFormData = async () => {
  try {
    const res = await axios.get(`${API_ROOT}/form-data/languages-genders-form-data`);
    if (res?.data?.success && res.data.data) {
      console.log("🔵 Languages and genders response:", res.data.data);
      return { success: true, data: res.data.data };
    }
  } catch (err) {
    console.warn("⚠️ languages-genders-form-data failed, trying fallback endpoints");
  }

  // Fallback: combine data from profile-form-data + flow-route-form-data
  try {
    const [profileRes, flowRes] = await Promise.all([
      axios.get(`${API_ROOT}/form-data/profile-form-data`),
      axios.get(`${API_ROOT}/form-data/flow-route-form-data`),
    ]);

    const languages = profileRes?.data?.data?.languages || [];
    const genders = flowRes?.data?.data?.genders || [];

    return { success: true, data: { languages, genders } };
  } catch (err) {
    const status = err?.response?.status;
    return {
      success: false,
      status,
      error: err?.message || "Request failed",
    };
  }
};