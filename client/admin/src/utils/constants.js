// API Endpoints
export const API_ENDPOINTS = {
  THERAPISTS: '/therapists',
  ORGANIZATIONS: '/organizations',
  ACTION_TYPES: '/action-types',
  LANGUAGES: '/languages',
  GENDERS: '/genders',
  CANCEL_REASONS: '/cancel-reasons',
  ORG_USERS: '/org-users',
  FIXED_TEXTS: '/fixed-texts',
  STATS: '/stats',
  CONSULTING_METHOD: '/consultingMethods',
  EMOTIONS: '/emotions',
  TRAITS: '/traits',
  NEEDS: '/needs',
};

// Navigation Menu Items
export const MENU_ITEMS = [
  {
    title: 'נתונים קבועים',
    children: [
      { title: 'מטפלים', path: '/therapists' },
      { title: 'ארגונים וקהילות', path: '/organizations' },
      { title: 'סוגי פעולות', path: '/action-types' },
      { title: 'שפות', path: '/languages' },
      { title: 'מגדרים', path: '/genders' },
      { title: 'סיבות ביטול', path: '/cancel-reasons' },
      { title: 'משתמשים ארגוניים', path: '/org-users' },
      { title: 'שיטות ייעוץ', path: '/consultingMethods' },
      { title: 'רגשות', path: '/emotions' },
      { title: 'תכונות', path: '/traits' },
      { title: 'צרכים', path: '/needs' },
    ]
  },
  {
    title: 'טקסטים קבועים',
    children: [
      { title: 'ניהול טקסטים', path: '/fixed-texts' },
    ]
  },
  {
    title: 'נתונים סטטיסטיים',
    children: [
      { title: 'סטטיסטיקות המערכת', path: '/statistics' },
    ]
  },
];

// Action Types Enum
export const ACTION_TYPES = {
  MULTIPLE_CHOICE: 'multipleChoice',
  FREE_TEXT: 'freeText',
  SYSTEM_TEXT: 'systemText',
  AI_SEARCH: 'aiSearch',
  IMAGE_UPLOAD: 'imageUpload',
  VIDEO_UPLOAD: 'videoUpload',
  LINK_UPLOAD: 'linkUpload',
  FILE_UPLOAD: 'fileUpload',
  LINK_EXISTING_CHAT: 'linkExistingChat',
  LINK_FUTURE_CHAT: 'linkFutureChat',
  END_CHAT: 'endChat',
};

// Action Types Labels (Hebrew)
export const ACTION_TYPES_LABELS = {
  multipleChoice: 'שאלות עם תשובות לבחירה',
  freeText: 'שאלה עם תשובה בטקסט חופשי',
  systemText: 'הודעת טקסט של המערכת',
  aiSearch: 'חיפוש תוכן במנוע AI',
  imageUpload: 'העלאת תמונה',
  videoUpload: 'העלאת סרטון',
  linkUpload: 'העלאת קישור',
  fileUpload: 'העלאת קובץ',
  linkExistingChat: 'קישור לשיחה קיימת',
  linkFutureChat: 'קישור לשיחה עתידית',
  endChat: 'סיום שיחה',
};

// Therapist Main Specialties
export const THERAPIST_SPECIALTIES = {
  PSYCHOLOGY: 'פסיכולוגיה',
  ALTERNATIVE_THERAPY: 'טיפול אלטרנטיבי',
  NUTRITION_COUNSELING: 'ייעוץ תזונתי',
  ORGANIZATIONAL_COUNSELING: 'ייעוץ ארגוני וקהילתי',
};

// Therapist Sub Specialties
export const THERAPIST_SUB_SPECIALTIES = {
  // Psychology
  POST_TRAUMA: 'פוסט טראומה',
  ANXIETY_DEPRESSION: 'חרדה ודכאון',
  LONELINESS: 'בדידות',
  COUPLE_THERAPY: 'זוגיות',
  PARENTING: 'הורות',
  IDENTITY: 'זהות',
  HARASSMENT: 'הטרדה',
  EATING_DISORDERS: 'הפרעות אכילה',
  ADDICTIONS: 'התמכרויות',
  
  // Alternative Therapy
  MINDFULNESS: 'מיינדפולנס',
  NLP: 'NLP',
  LISTENING_SUPPORT: 'הקשבה ותמיכה נפשית',
  
  // Nutrition
  RAMBAM_THEORY: 'תורת הרמב"ם',
  VEGETARIANISM: 'צמחונות וטבעונות',
  
  // Organizational
  GROUP_FACILITATION: 'הנחיית קבוצות',
  ORG_COMMUNITY_COUNSELING: 'ייעוץ לארגון או קהילה',
  GROUP_RESILIENCE: 'חוסן קבוצתי',
};

// Default Genders
export const DEFAULT_GENDERS = [
  { code: 'M', name: 'זכר' },
  { code: 'F', name: 'נקבה' },
  { code: 'O', name: 'אחר' },
  { code: 'NP', name: 'מעדיף לא לציין' },
];

// Fixed Text Types
export const FIXED_TEXT_TYPES = {
  CHAT_INTRO: 'CHAT_INTRO',
  ROUTING_EXPLANATION: 'ROUTING_EXPLANATION',
  FIRST_TIME_DECLARATION: 'FIRST_TIME_DECLARATION',
};

// Fixed Text Labels
export const FIXED_TEXT_LABELS = {
  CHAT_INTRO: 'הסבר למשתמש בתחילת שיחה',
  ROUTING_EXPLANATION: 'הצגת הסבר לניהול נתבי שיחות',
  FIRST_TIME_DECLARATION: 'למשתמש לפני תחילת שיחה בפעם הראשונה (הצהרה)',
};

// Statistics Labels
export const STATS_LABELS = {
  THERAPISTS_REGISTERED: 'מטפלים רשומים',
  THERAPISTS_APPROVED: 'מטפלים מאושרים',
  THERAPISTS_ALLOWED_TO_ROUTE: 'מטפלים מורשים לנתב שיחות',
  THERAPISTS_PENDING_APPROVAL: 'מטפלים ממתינים לאישור',
  USERS_WITH_CHAT: 'משתמשים שהמשיכו שיחה',
  USERS_WITHOUT_CHAT: 'משתמשים שיצאו בלי שיחה',
  AVG_WORDS_BEFORE_EXIT: 'ממוצע מילים לפני יציאה',
  VIDEO_CALLS_SCHEDULED: 'שיחות וידאו שנקבעו',
  VIDEO_CALLS_COMPLETED: 'שיחות וידאו שבוצעו',
  VIDEO_CALLS_MISSED: 'שיחות וידאו שלא בוצעו',
  VIDEO_CALLS_FUTURE: 'שיחות וידאו עתידיות',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  CREATED: 'נוצר בהצלחה',
  UPDATED: 'עודכן בהצלחה',
  DELETED: 'נמחק בהצלחה',
  SAVED: 'נשמר בהצלחה',
};

export default {
  API_ENDPOINTS,
  MENU_ITEMS,
  ACTION_TYPES,
  ACTION_TYPES_LABELS,
  THERAPIST_SPECIALTIES,
  THERAPIST_SUB_SPECIALTIES,
  DEFAULT_GENDERS,
  FIXED_TEXT_TYPES,
  FIXED_TEXT_LABELS,
  STATS_LABELS,
  SUCCESS_MESSAGES,
};