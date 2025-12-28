export const MENU_ITEMS = [
  {
    title: 'נתונים קבועים',
    children: [
      { title: 'מטפלים', path: '/therapists' },
      { title: 'ארגונים וקהילות', path: '/organizations' },
      { title: 'סוגי פעולות', path: '/action-types' },
      { title: 'שפות', path: '/languages' },
      { title: 'מגדרים', path: '/genders' },
      { title: 'טווחי גילאים', path: '/ages' },
      { title: 'סיבות ביטול', path: '/cancel-reasons' },
      { title: 'משתמשים ארגוניים', path: '/org-users' },
      { title: 'שיטות ייעוץ', path: '/consultingMethods' },
      { title: 'רגשות', path: '/emotions' },
      { title: 'תכונות', path: '/traits' },
      { title: 'צרכים', path: '/needs' },
      { title: 'נושאים ותת-נושאים', path: '/topics' },
      { title: 'התמחויות ראשיות ותתיות', path: '/specializations' },
    ]
  },
  {
    title: 'טקסטים קבועים',
    children: [
      {title: 'אתחולי צ\'אטבוט', path: '/chatBotInitializes' },
    ]
  },
  {
    title: 'נתונים סטטיסטיים',
    children: [
      { title: 'סטטיסטיקות המערכת', path: '/statistics' },
    ]
  },
];

export const menuConfig = {
  MENU_ITEMS
};