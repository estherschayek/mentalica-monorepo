// 📥 קובץ זה נועד להזין flows לדוגמה למסד הנתונים
const mongoose = require('mongoose');
const Flow = require('../../commonServer/models/flowModel');

// חיבור למסד
mongoose.connect('mongodb://localhost:27017/chatflow')
  .then(async () => {
    console.log('📡 Connected to MongoDB for flows seeding');

    // הזנת flows לדוגמה עם משתמש קבוע
    const sampleUserId = '68b701f3716b3925f326a6c0'; // מתוך הלוגים שלך
    
    const flows = [
      {
        id: 'flow-1-' + Date.now(),
        name: 'נתב שיחה בנושא חרדה',
        description: 'שיחה שמתמקדת בטיפול בחרדה ובטכניקות הרגעה',
        audience: 'מבוגרים, 25-45',
        topic: 'בריאות הנפש',
        subTopic: 'חרדה',
        createdBy: new mongoose.Types.ObjectId(sampleUserId),
        metadata: {
          specialty: 'בריאות הנפש',
          subSpecialty: 'חרדה',
          audience: {
            gender: 'כללי',
            ageRange: '25-45'
          },
          createdAt: new Date()
        },
        actions: []
      },
      {
        id: 'flow-2-' + Date.now(),
        name: 'נתב שיחה בנושא דיכאון',
        description: 'שיחה המתמקדת בזיהוי ובטיפול בדיכאון',
        audience: 'נשים, 18-35',
        topic: 'בריאות הנפש',
        subTopic: 'דיכאון',
        createdBy: new mongoose.Types.ObjectId(sampleUserId),
        metadata: {
          specialty: 'בריאות הנפש',
          subSpecialty: 'דיכאון',
          audience: {
            gender: 'נקבה',
            ageRange: '18-35'
          },
          createdAt: new Date()
        },
        actions: []
      },
      {
        id: 'flow-3-' + Date.now(),
        name: 'נתב שיחה לניהול מתח',
        description: 'כלים ושיטות לניהול מתח ולחץ בחיים היומיומיים',
        audience: 'גברים, 30-50',
        topic: 'בריאות הנפש',
        subTopic: 'ניהול מתח',
        createdBy: new mongoose.Types.ObjectId(sampleUserId),
        metadata: {
          specialty: 'בריאות הנפש',
          subSpecialty: 'ניהול מתח',
          audience: {
            gender: 'זכר',
            ageRange: '30-50'
          },
          createdAt: new Date()
        },
        actions: []
      }
    ];

    // מחיקת נתונים קיימים והוספת החדשים
    await Flow.deleteMany({ createdBy: new mongoose.Types.ObjectId(sampleUserId) });
    await Flow.insertMany(flows);
    console.log(`✅ ${flows.length} flows seeded successfully for user ${sampleUserId}`);

    mongoose.disconnect();
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });
