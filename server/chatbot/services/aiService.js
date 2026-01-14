const axios = require("axios");

/**
 * AI Service
 * Integrates with AI endpoints for generating responses to open-ended questions
 */

const AI_ENDPOINT = process.env.AI_ENDPOINT || "http://localhost:3001/api/chat";
const AI_API_KEY = process.env.AI_API_KEY;

/**
 * Generate AI response for user message
 * @param {String} message - User's message
 * @param {String} context - Conversation context (optional)
 * @returns {String} AI generated response
 */
exports.generateResponse = async (message, context = "") => {
  try {
    // TODO: Integrate with actual AI service endpoint
    // For now, return a placeholder response
    
    if (process.env.NODE_ENV === "production" && AI_ENDPOINT) {
      // Make actual API call to AI service
      const response = await axios.post(
        AI_ENDPOINT,
        {
          message,
          context,
          type: "chatbot",
        },
        {
          headers: {
            "Content-Type": "application/json",
            ...(AI_API_KEY && { Authorization: `Bearer ${AI_API_KEY}` }),
          },
          timeout: 30000, // 30 second timeout
        }
      );

      return response.data.response || response.data.message;
    }

    // Development/fallback response
    return generateFallbackResponse(message);
  } catch (error) {
    console.error("❌ Error generating AI response:", error.message);
    return generateFallbackResponse(message);
  }
};

/**
 * Generate a fallback response when AI service is unavailable
 * @param {String} message - User's message
 * @returns {String} Fallback response
 */
function generateFallbackResponse(message) {
  const responses = [
    "אני מבין/ה את מה שאתה אומר/ת. זה נשמע מאתגר.",
    "תודה על השיתוף. איך זה גורם לך להרגיש?",
    "אני כאן כדי להקשיב. ספר/י לי עוד על זה.",
    "זה נשמע כמו מצב לא פשוט. מה הדבר שהכי קשה לך בזה?",
    "אני מעריך/ה את הפתיחות שלך. בוא/י ננסה להבין את זה ביחד.",
  ];

  // Simple keyword-based responses
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes("עצוב") || lowerMessage.includes("דכדוך")) {
    return "אני מצטער/ת לשמוע שאתה מרגיש/ה ככה. עצב הוא רגש טבעי והוא חלק מהחוויה האנושית. האם יש משהו ספציפי שגרם לך להרגיש ככה?";
  }
  
  if (lowerMessage.includes("חרדה") || lowerMessage.includes("מפחד")) {
    return "חרדה יכולה להיות מאתגרת מאוד. זה חשוב לזכור שאתה לא לבד בזה. מה המצבים שבהם החרדה הכי חזקה?";
  }
  
  if (lowerMessage.includes("בודד") || lowerMessage.includes("בדידות")) {
    return "תחושת בדידות יכולה להיות קשה. חשוב לדעת שיש אנשים שאכפת להם. האם יש מישהו קרוב שאתה יכול/ה לפנות אליו?";
  }

  // Return random empathetic response
  return responses[Math.floor(Math.random() * responses.length)];
}

/**
 * Classify user message to determine routing
 * @param {String} message - User's message
 * @returns {Object} Classification result with topic and confidence
 */
exports.classifyMessage = async (message) => {
  try {
    // TODO: Integrate with actual AI classification service
    
    // Simple keyword-based classification for now
    const lowerMessage = message.toLowerCase();
    
    const classifications = [
      { keywords: ["חרדה", "דאגה", "פחד", "מתוח"], topic: "חרדה", confidence: 0.8 },
      { keywords: ["עצוב", "דכדוך", "דיכאון", "מדוכא"], topic: "דכדוך", confidence: 0.8 },
      { keywords: ["בודד", "בדידות", "לבד", "מנוכר"], topic: "בדידות", confidence: 0.8 },
      { keywords: ["ביטחון", "בושה", "נחיתות", "לא טוב"], topic: "חוסר ביטחון", confidence: 0.7 },
      { keywords: ["כעס", "כועס", "זועם", "מתוסכל"], topic: "כעס", confidence: 0.7 },
    ];

    for (const classification of classifications) {
      for (const keyword of classification.keywords) {
        if (lowerMessage.includes(keyword)) {
          return {
            topic: classification.topic,
            confidence: classification.confidence,
          };
        }
      }
    }

    return {
      topic: "כללי",
      confidence: 0.5,
    };
  } catch (error) {
    console.error("❌ Error classifying message:", error);
    return {
      topic: "כללי",
      confidence: 0.3,
    };
  }
};

module.exports = exports;
