Mentalica Group Video Room

תיאור הרכיב:
רכיב שיחות וידאו קבוצתיות עד 12 משתתפים עם תמיכה במנחה, הקצאת זמן דיבור, צ'אט, אמוג'ים, שיתוף מסך וניהול מתקדם בזמן אמת על בסיס Twilio Video.

בעל/ת אחריות:
חדוי אלבז

יכולות מרכזיות:

שיחות וידאו מרובות משתתפים (עד 12)

תמיכה בתפקידי Moderator ו-Participant

זיהוי דובר אוטומטי Dominant Speaker Detection

חלוקת זמן דיבור: מנחה 10% ושאר הזמן מתחלק בין המשתתפים

ספירת זמן דיבור רק בעת דיבור בפועל

העברת זמן בין משתתפים ע"י המנחה

סימון משתתפים: זהב = מנחה, ירוק = דובר פעיל, אדום = רגיל

צ'אט חי עם מד הודעות שלא נקראו

אמוג׳ים מונפשים על המסך

שיתוף מסך דו-כיווני

פאנל ניהול מלא למנחה

תלויות בתיקיות:
Server:
routes/token.js – יצירת טוקן Twilio
routes/moderator.js – אימות מנחה

Client – Hooks:
useGroupRoom.js – ניהול חדר, זמנים ודובר פעיל
useChat.js – צ׳אט ונוטיפיקציות
useEmoji.js – האנימציה של האמוג׳ים
useGalleryRecording.js – הקלטת שיחה

Client – Components:
GroupParticipantVideo.jsx
ModeratorPanel.jsx
Controls.jsx
ChatInput.jsx
ScreenShareView.jsx
EmojiFloatContainer.jsx

Styles:
styles.css – grid, מסגרות, פאנל מנחה, notification badge

טכנולוגיות:
React
Twilio Video SDK
JavaScript ES6
CSS Grid / Flexbox
emoji-picker-react

תהליך התחברות:

בחירת תפקיד (מנחה/משתתף)

אימות מנחה אם נדרש

בקשת טוקן מהשרת

התחברות לטוויליו

יצירת Data Track

חלוקת זמן

זיהוי דובר → ספירת זמן

אבטחה:
אימות מנחה בשרת בלבד
Token עם ACL
אין שמירת סיסמאות בקליינט



פיתוח: חדוי אלבז