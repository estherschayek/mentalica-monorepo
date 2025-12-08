// const PromptInput = require('../models/promptInputs.js');

// // שמירת נתוני טופס
// const savePromptInput = async (req, res) =>  {
//   try {
//     const data = req.body;
//     const saved = await PromptInput.create(data);
//     res.json({ success: true, data: saved });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: err.message });
//   }
// };

// // הפקת פרומפט לפי ID
// const generatePromptById = async (req, res) => {
//   try {
//     const item = await PromptInput.findById(req.params.id);
//     if (!item) return res.status(404).json({ error: 'Prompt not found' });

//     const prompt = `
// אתה פסיכולוג קליני מומחה עם ניסיון מעשי ומחקרי בתחום.

// תחום המצוקה של המשתמש: ${item.distressField} - ${item.distressDescription}

// המגדר של המשתמש הוא: ${item.gender}
// גיל: ${item.age}

// בשיחות קודמות עם המשתמש נמצא כי: ${item.previousConversationContext}

// לשאלה: ${item.openQuestion}

// תשובת המשתמש: ${item.userAnswer}

// מה היית אומר למשתמש הזה, באמירה (של סוכן יועץ)
// או בשאלה (של סוכן מתחקר), על מנת לאפשר למשתמש להגיע לתובנות נוספות לגבי מצבו, לתמוך בו או לשכנע אותו לבצע פעולות לשיפור המצב בשיטות טיפוליות שאתה מכיר?
// `;

//     res.json({ prompt });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: err.message });
//   }
// };
// module.exports = { savePromptInput, generatePromptById };
const AgentFlow = require('../models/AgentFlow'); 
const PromptInput = require('../models/promptInputs'); // וודא שהשם תואם לקובץ שלך (לפעמים זה promptInputs.js ולפעמים promptInput.js)

// --- פונקציות ישנות (חובה להשאיר אותן כי ה-Router דורש אותן) ---

// 1. שמירת נתוני טופס (פונקציה בסיסית)
const savePromptInput = async (req, res) => {
  try {
    const data = req.body;
    const saved = await PromptInput.create(data);
    res.json({ success: true, data: saved });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// 2. הפקת פרומפט לפי ID (פונקציה ישנה)
const generatePromptById = async (req, res) => {
  try {
    const item = await PromptInput.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Prompt not found' });

    // לוגיקה ישנה - אפשר להשאיר לתאימות
    const prompt = `אתה פסיכולוג... (המשך הפרומפט הישן)... \n שאלה: ${item.openQuestion}`;

    res.json({ prompt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// --- פונקציות חדשות (הלוגיקה החכמה) ---

// פונקציית עזר לבניית הפרומפט (לא צריך לייצא אותה החוצה, היא פנימית לקובץ הזה)
// controllers/promptController.js

// 1. פונקציית העזר לבניית הטקסט
const buildFullPrompt = (item, matchedRule, flowName) => {
    
    let instructions = "";
    
    if (matchedRule) {
        // רמה 1: מצאנו חוק ספציפי (למשל: טיפול באשמה)
        instructions = `
**--- הנחיות ספציפיות (${matchedRule.emotionPattern}) ---**
1. **סוג הסוכן:** עליך לפעול כסוכן מסוג: "${matchedRule.agentType}".
2. **אסטרטגיה:** ${matchedRule.agentResponse}.
3. **דגשים:** שים לב למילים: ${(matchedRule.keyWords || []).join(', ')}.
        `.trim();
    } else {
        // רמה 2: לא מצאנו חוק, אז ניתן הנחיה כללית שקשורה לנושא הנתב
        instructions = `
**--- הנחיות כלליות לנושא: ${flowName} ---**
פעל כיועץ מקצועי המתמחה ב${flowName}. נסה להבין את שורש הבעיה ולהציע תמיכה ראשונית, מאחר ולא זוהה רגש ספציפי המוגדר במערכת.
        `.trim();
    }

    return `
### תפקיד (Role)
אתה פסיכולוג וירטואלי חכם ומומחה AI.

${instructions}

### נתוני המקרה שהתקבלו
* **הקשר השיחה (נתב):** ${flowName}
* **רגש/מצב שזוהה:** ${item.emotionPattern}
* **פירוט המצוקה:** ${item.distressDescription}
* **שאלה:** ${item.openQuestion}
* **תשובת משתמש:** ${item.userAnswer}

### המשימה
כתוב תגובה רגישה ומותאמת אישית למשתמש.
`;
};

/// 2. הפונקציה הראשית והמתוקנת
const generateFullPromptFromData = async (req, res) => {
    try {
        console.log("\n--- 🔍 התחלת תהליך זיהוי חכם ---");

        // 1. הכנת הנתונים
        const { flowRouteName, emotionPattern, distressDescription } = req.body;
        
        // מנקים רווחים וממירים לאותיות קטנות (אם היה אנגלית)
        const userInputEmotion = (emotionPattern || "").trim();
        const userInputDesc = (distressDescription || "").trim();

        console.log(`📥 קלט מהמשתמש: רגש='${userInputEmotion}', תיאור='${userInputDesc}'`);

        // 2. שליפת הנתב
        const flowDoc = await AgentFlow.findOne({ flowRouteName: flowRouteName });

        if (!flowDoc || !flowDoc.rules) {
            console.log("❌ שגיאה: נתב לא נמצא או שאין לו חוקים.");
            return res.json({ success: true, prompt: buildFullPrompt(req.body, null, flowRouteName), matchedRule: 'None' });
        }

        let matchedRule = null;

        // --- הלוגיקה החדשה: עוברים על כל החוקים ומחפשים את הטוב ביותר ---
        
        // נחפש קודם כל התאמה "חזקה" (בשדה הרגש)
        matchedRule = flowDoc.rules.find(r => {
            const ruleName = (r.emotionPattern || "").trim();
            const keywords = r.keyWords || [];

            // בדיקה 1: האם המשתמש כתב בדיוק את שם החוק? (למשל: "תסכול" === "תסכול")
            const isExact = ruleName === userInputEmotion;

            // בדיקה 2: האם הקלט של המשתמש מכיל את שם החוק? (למשל: "תחושת תסכול" מכיל "תסכול")
            const isSoft = userInputEmotion.includes(ruleName) && ruleName.length > 1;

            // בדיקה 3: האם מילה כלשהי מהקלט נמצאת במילות המפתח של החוק?
            // (למשל: המשתמש כתב "נמאס לי", ובחוק "תסכול" יש מילת מפתח "נמאס")
            const isKeywordInEmotion = keywords.some(k => userInputEmotion.includes(k.trim()));

            // בדיקת התאמה
            const isMatch = isExact || isSoft || isKeywordInEmotion;

            if (isMatch) {
                if (r.isActive) {
                    console.log(`✅ נמצאה התאמה בחוק "${ruleName}"!`);
                    return true;
                } else {
                    console.log(`⚠️ נמצאה התאמה לחוק "${ruleName}", אך הוא מסומן כ-isActive: false ולכן נדלג עליו.`);
                }
            }
            return false;
        });

        // אם עדיין לא מצאנו, נחפש בתוך התיאור הארוך (Distress Description)
        if (!matchedRule && userInputDesc) {
            console.log("🔎 לא נמצאה התאמה בכותרת, מחפש בתוך התיאור...");
            matchedRule = flowDoc.rules.find(r => {
                if (!r.isActive) return false;
                const keywords = r.keyWords || [];
                // האם אחת ממילות המפתח של החוק מופיעה בתיאור שהמשתמש כתב?
                return keywords.some(k => userInputDesc.includes(k.trim()));
            });
        }

        // ברירת מחדל
        if (!matchedRule) {
            console.log("⚠️ לא נמצא שום חוק ספציפי. מחפש ברירת מחדל.");
            matchedRule = flowDoc.rules.find(r => r.emotionPattern === 'DEFAULT' || r.emotionPattern === 'כללי');
        }

        // 3. יצירת רשומת PromptInput (עם הגנה משגיאות)
        let savedInput = req.body;
        try {
            // שומרים את מה שזוהה בפועל אם יש צורך, או את המקור
            savedInput = await PromptInput.create({
                ...req.body,
                emotionPattern: matchedRule ? matchedRule.emotionPattern : userInputEmotion 
            });
        } catch (e) {
            console.log("הערה: השמירה ל-DB נכשלה (וזה בסדר לתצוגה בלבד):", e.message);
        }

        // 4. החזרה
        const fullPrompt = buildFullPrompt(savedInput, matchedRule, flowRouteName);
        console.log(`🚀 סיום: נשלח פרומפט המבוסס על חוק: ${matchedRule ? matchedRule.emotionPattern : 'כללי'}\n`);

        res.json({ 
            success: true, 
            prompt: fullPrompt, 
            matchedRule: matchedRule ? matchedRule.emotionPattern : 'Generic' 
        });

    } catch (err) {
        console.error('CRITICAL ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};
// --- ייצוא כל הפונקציות החוצה ---
module.exports = { 
    savePromptInput, 
    generatePromptById, 
    generateFullPromptFromData 
};