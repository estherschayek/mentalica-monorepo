import mongoose from 'mongoose';

const PromptLogSchema = new mongoose.Schema({
    // --- זיהוי ---
    conversationId: { type: String, required: true, index: true },
    userId: { type: String, index: true },
    
    // --- התוכן הטכני (מה קרה בפועל) ---
    originalUserText: { type: String, required: true }, // מה המשתמש כתב
    fullPromptSent: { type: String },                   // מה נשלח ל-AI (לצרכי דיבוג)
    aiResponse: { type: String, required: true },       // מה ה-AI ענה

    // --- הקשר (כדי שהמטפל יבין את הסיטואציה) ---
    flowName: { type: String, default: "General" },
    step: { type: String },                             // למשל: advisor / listener
    detectedEmotion: { type: String },

    // --- בקרה ושיפור (החלק של המטפל) ---
    reviewStatus: { 
        type: String, 
        enum: ['pending', 'approved', 'edited', 'rejected'], 
        default: 'pending' // ברירת מחדל: ממתין למטפל
    },
    
    // הפיכה לגנרית (המטפל ימלא את זה בעתיד)
    generalizedUserText: { type: String }, 
    
    // התשובה המאושרת (המטפל ימלא את זה בעתיד)
    approvedResponse: { type: String }, 
    
    // הערות פנימיות
    therapistNotes: { type: String }

}, { timestamps: true });

export default mongoose.model('PromptLog', PromptLogSchema);