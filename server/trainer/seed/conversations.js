// 📥 קובץ זה נועד להזין נתוני שיחות לדוגמה למסד הנתונים
const mongoose = require('mongoose');
const Conversation = require('../../commonServer/models/Conversation');

// חיבור למסד
mongoose.connect('mongodb://localhost:27017/chatflow')
  .then(async () => {
    console.log('📡 Connected to MongoDB for conversations seeding');

    // הזנת שיחות לדוגמה
    const conversations = [
      {
        topic: 'בריאות הנפש',
        subtopic: 'תמיכה רגשית',
        gender: 'כללי',
        ageRange: '18-65',
        content: 'שיחה שמתמקדת בנושאי בריאות הנפש, תמיכה רגשית ורווחה נפשית',
        participants: [{ name: 'מטפל מומחה' }],
        createdAt: new Date('2024-01-15')
      },
      {
        topic: 'בריאות הנפש',
        subtopic: 'בני נוער',
        gender: 'כללי',
        ageRange: '13-18',
        content: 'שיחה על בריאות הנפש בקרב בני נוער, אתגרים ופתרונות',
        participants: [{ name: 'מטפל בני נוער' }],
        createdAt: new Date('2024-01-10')
      },
      {
        topic: 'בריאות הנפש',
        subtopic: 'מבוגרים',
        gender: 'כללי',
        ageRange: '25-65',
        content: 'שיחה על בריאות הנפש בקרב מבוגרים, התמודדות וכלים',
        participants: [{ name: 'מטפל מבוגרים' }],
        createdAt: new Date('2024-01-05')
      },
      {
        topic: 'בריאות הנפש',
        subtopic: 'קהילה',
        gender: 'כללי',
        ageRange: '18-65',
        content: 'שיחה על קידום בריאות הנפש בקהילה ותמיכה קבוצתית',
        participants: [{ name: 'מטפל קהילתי' }],
        createdAt: new Date('2024-01-01')
      },
      {
        topic: 'חרדה',
        subtopic: 'חרדה חברתית',
        gender: 'נקבה',
        ageRange: '16-25',
        content: 'שיחה המתמקדת בטיפול בחרדה חברתית אצל נשים צעירות',
        participants: [{ name: 'מטפלת מומחית בחרדות' }],
        createdAt: new Date('2024-01-20')
      },
      {
        topic: 'דיכאון',
        subtopic: 'דיכאון עונתי',
        gender: 'זכר',
        ageRange: '30-50',
        content: 'שיחה על התמודדות עם דיכאון עונתי אצל גברים',
        participants: [{ name: 'מטפל מומחה בדיכאון' }],
        createdAt: new Date('2024-01-12')
      },
      {
        topic: 'מתח',
        subtopic: 'ניהול לחץ',
        gender: 'כללי',
        ageRange: '25-45',
        content: 'כלים ושיטות לניהול מתח ולחץ במקום העבודה ובחיים האישיים',
        participants: [{ name: 'מטפל בטכניקות הרפיה' }],
        createdAt: new Date('2024-01-18')
      },
      {
        topic: 'זוגיות',
        subtopic: 'תקשורת זוגית',
        gender: 'כללי',
        ageRange: '25-60',
        content: 'שיחה על שיפור התקשורת הזוגית ופתרון קונפליקטים',
        participants: [{ name: 'מטפל זוגי' }],
        createdAt: new Date('2024-01-08')
      }
    ];

    // מחיקת נתונים קיימים והוספת החדשים
    await Conversation.deleteMany();
    await Conversation.insertMany(conversations);
    console.log(`✅ ${conversations.length} conversations seeded successfully`);

    mongoose.disconnect();
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });
