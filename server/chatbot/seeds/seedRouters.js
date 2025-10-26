require("dotenv").config();
const mongoose = require("mongoose");
const Router = require("../../commonServer/models/Router");

/**
 * Seed script for creating default conversation routers
 * Run with: node server/chatbot/seeds/seedRouters.js
 */

const routers = [
  {
    name: "חרדה",
    topic: "חרדה",
    description: "נתב שיחה למטופלים המתמודדים עם חרדה ומתח",
    trigger_keywords: ["חרדה", "דאגה", "פחד", "מתוח", "לחץ", "stress", "anxiety"],
    specialization_mapping: "טיפול בחרדה",
    is_active: true,
    priority: 10,
    flow_config: {
      welcome_message: "אני רואה שאתה מתמודד עם חרדה. אני כאן לעזור לך להבין ולהתמודד עם הרגשות האלה.",
      initial_questions: [
        "מתי התחלת להרגיש חרדה?",
        "מה גורם לך להרגיש חרדה במיוחד?",
        "איך החרדה משפיעה על חיי היום-יום שלך?"
      ]
    }
  },
  {
    name: "דכדוך",
    topic: "דכדוך",
    description: "נתב שיחה למטופלים המתמודדים עם דכאון ועצבות",
    trigger_keywords: ["עצוב", "דכדוך", "דיכאון", "מדוכא", "אין חשק", "depression"],
    specialization_mapping: "טיפול בדיכאון",
    is_active: true,
    priority: 10,
    flow_config: {
      welcome_message: "אני מבין שאתה מרגיש עצוב. זה אומץ גדול לפנות לעזרה. בוא ננסה להבין ביחד מה אתה עובר.",
      initial_questions: [
        "כמה זמן אתה מרגיש ככה?",
        "מה גורם לך להרגיש עצוב במיוחד?",
        "האם יש דברים שעדיין גורמים לך שמחה?"
      ]
    }
  },
  {
    name: "בדידות",
    topic: "בדידות",
    description: "נתב שיחה למטופלים המתמודדים עם תחושת בדידות",
    trigger_keywords: ["בודד", "בדידות", "לבד", "מנוכר", "אין חברים", "lonely"],
    specialization_mapping: "טיפול בבדידות",
    is_active: true,
    priority: 9,
    flow_config: {
      welcome_message: "תחושת בדידות יכולה להיות קשה מאוד. אני כאן להקשיב ולעזור לך למצוא דרכים להתחבר.",
      initial_questions: [
        "מתי אתה מרגיש הכי בודד?",
        "האם יש אנשים בחיים שלך שאתה יכול לפנות אליהם?",
        "מה היית רוצה לשנות במצב שלך?"
      ]
    }
  },
  {
    name: "חוסר ביטחון",
    topic: "חוסר ביטחון",
    description: "נתב שיחה למטופלים המתמודדים עם חוסר ביטחון עצמי",
    trigger_keywords: ["ביטחון", "בושה", "נחיתות", "לא טוב מספיק", "insecurity"],
    specialization_mapping: "חיזוק ביטחון עצמי",
    is_active: true,
    priority: 8,
    flow_config: {
      welcome_message: "כולנו מרגישים לפעמים חוסר ביטחון. זה לא אומר שמשהו לא בסדר איתך. בוא נעבוד על זה ביחד.",
      initial_questions: [
        "באילו מצבים אתה מרגיש חוסר ביטחון במיוחד?",
        "מה גורם לך להרגיש לא מספיק טוב?",
        "מה היו הרגעים בהם הרגשת ביטחון?"
      ]
    }
  },
  {
    name: "כעס",
    topic: "כעס",
    description: "נתב שיחה למטופלים המתמודדים עם כעס ותסכול",
    trigger_keywords: ["כעס", "כועס", "זועם", "מתוסכל", "anger", "frustrated"],
    specialization_mapping: "ניהול כעס",
    is_active: true,
    priority: 8,
    flow_config: {
      welcome_message: "כעס הוא רגש טבעי, אבל חשוב ללמוד איך לנהל אותו. אני כאן לעזור לך.",
      initial_questions: [
        "מה גורם לך להרגיש כעס?",
        "איך אתה מבטא את הכעס שלך?",
        "מה קורה אחרי שאתה כועס?"
      ]
    }
  },
  {
    name: "לחץ",
    topic: "לחץ",
    description: "נתב שיחה למטופלים המתמודדים עם לחץ ועומס",
    trigger_keywords: ["לחץ", "עומס", "עייף", "exhausted", "stress", "overwhelmed"],
    specialization_mapping: "ניהול לחץ",
    is_active: true,
    priority: 7,
    flow_config: {
      welcome_message: "לחץ זה חלק מהחיים, אבל חשוב לדעת איך להתמודד איתו. בוא נמצא דרכים שיעזרו לך.",
      initial_questions: [
        "מה גורם לך הכי הרבה לחץ עכשיו?",
        "איך הלחץ משפיע עליך?",
        "מה עוזר לך להירגע?"
      ]
    }
  },
  {
    name: "אבל",
    topic: "אבל",
    description: "נתב שיחה למטופלים המתמודדים עם אובדן ואבל",
    trigger_keywords: ["אבל", "אובדן", "נפטר", "מת", "grief", "loss"],
    specialization_mapping: "טיפול באבל",
    is_active: true,
    priority: 10,
    flow_config: {
      welcome_message: "אני מצטער מאוד על האובדן שלך. אבל הוא תהליך טבעי ולוקח זמן. אני כאן לתמוך בך.",
      initial_questions: [
        "מתי קרה האובדן?",
        "איך אתה מתמודד עם הכאב?",
        "האם יש לך מערכת תמיכה?"
      ]
    }
  },
  {
    name: "כללי",
    topic: "אחר",
    description: "נתב כללי לכל נושא שאינו מוגדר במפורש",
    trigger_keywords: ["אחר", "כללי", "לא יודע", "other"],
    specialization_mapping: "טיפול כללי",
    is_active: true,
    priority: 1,
    flow_config: {
      welcome_message: "אני כאן לעזור לך. ספר לי מה מטריד אותך ונראה איך אפשר לעזור.",
      initial_questions: [
        "מה מפריע לך היום?",
        "איך אתה מרגיש?",
        "מה הייתה רוצה לשנות?"
      ]
    }
  }
];

async function seedRouters() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI not found in environment variables");
    }

    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ Connected to MongoDB");

    // Clear existing routers (optional - comment out if you want to keep existing data)
    // await Router.deleteMany({});
    // console.log("🗑️ Cleared existing routers");

    // Insert routers
    for (const routerData of routers) {
      const existingRouter = await Router.findOne({ name: routerData.name });
      
      if (existingRouter) {
        console.log(`⚠️ Router "${routerData.name}" already exists - skipping`);
      } else {
        await Router.create(routerData);
        console.log(`✅ Created router: ${routerData.name}`);
      }
    }

    console.log("\n🎉 Seeding completed successfully!");
    console.log(`📊 Total routers in database: ${await Router.countDocuments()}`);

    // Disconnect
    await mongoose.disconnect();
    console.log("👋 Disconnected from MongoDB");
  } catch (error) {
    console.error("❌ Error seeding routers:", error);
    process.exit(1);
  }
}

// Run the seed function
seedRouters();
