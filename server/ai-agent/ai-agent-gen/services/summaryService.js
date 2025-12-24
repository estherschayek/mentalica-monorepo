import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// פונקציה שמקבלת מערך הודעות ומחזירה טקסט סיכום
export const generateChatSummary = async (messages, oldSummary = "") => {
    // לוקחים את 10 ההודעות האחרונות
    const recentText = messages.slice(-10).map(m => `${m.role || (m.user ? 'user' : 'agent')}: ${m.content || m.user || m.ai}`).join('\n');

    const prompt = `
    יש לך סיכום קיים: "${oldSummary}"
    והנה ההתכתבות החדשה:
    ${recentText}
    
    עליך להחזיר אובייקט JSON בלבד (ללא טקסט נוסף) במבנה הבא:
    {
        "text": "טקסט הסיכום המילולי (עד 50 מילים)",
        "dominantEmotion": "הרגש המרכזי במילה אחת (למשל: אשמה, כעס, עצב, שמחה)",
        "mainTopic": "נושא השיחה במשפט"
    }
    `;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini", 
            messages: [{ role: "system", content: prompt }],
            temperature: 0.3,
            response_format: { type: "json_object" } // 👈 מבטיח תשובת JSON
        });
        
        return JSON.parse(response.choices[0].message.content);
    } catch (e) {
        console.error("Summary Generation Error:", e);
        // במקרה שגיאה מחזירים אובייקט ברירת מחדל
        return { text: oldSummary, dominantEmotion: "כללי", mainTopic: "שיחה כללית" }; 
    }
};

