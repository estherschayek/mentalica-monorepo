const { findMatchingFlows, findBestMatchingFlow } = require('../services/flowMatchingService');
const Chat = require("../../commonServer/models/Chat");
const ConversationFlow = require("../../commonServer/models/flowModel");
const flowService = require("../services/flowService");
/**
 * Get flows matching topic, subtopic, age (from birthYear), and gender
 * 
 * Request body:
 * - topic: string (main topic)
 * - subTopic: string (sub topic)
 * - birthYear: number (birth year - will be converted to age and matched to age range)
 * - gender: string (gender)
 * 
 * Returns:
 * - success: boolean
 * - data: array of matching flows (or single best match if bestMatch=true)
 * - count: number of matches
 */
exports.getFlowByTopicAgeGender = async (req, res) => {
    try {
        const { topic, subTopic, birthYear, gender, bestMatch = false } = req.body;
        
        // Validate required parameters
        if (!topic) {
            return res.status(400).json({ 
                success: false, 
                error: 'Topic is required' 
            });
        }
        
        console.log('🔍 Searching flows with:', { topic, subTopic, birthYear, gender, bestMatch });
        
        let result;
        if (bestMatch) {
            // Return the best matching flow
            result = await findBestMatchingFlow({ topic, subTopic, birthYear, gender });
            return res.status(200).json({ 
                success: true, 
                data: result,
                count: result ? 1 : 0
            });
        } else {
            // Return all matching flows
            result = await findMatchingFlows({ topic, subTopic, birthYear, gender });
            return res.status(200).json({ 
                success: true, 
                data: result,
                count: result.length
            });
        }
    } catch (error) {
        console.error('❌ Error in getFlowByTopicAgeGender:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
} 


// helper: דוחפים אירוע להיסטוריה בפורמט type/content (כמו אצלך)
async function pushEvent(chatId, { type, content, meta }) {
  // content נשמור כ-string כדי לא לשבור schema קשיח
  const toStore =
    typeof content === "string" ? content : JSON.stringify(content ?? {});

  await Chat.updateOne(
    { _id: chatId },
    {
      $push: {
        chat_content: {
          timestamp: new Date(),
          type,
          content: toStore,
          ...(meta ? { meta } : {}),
        },
      },
    }
  );
}

exports.initFlow = async (req, res) => {
  try {
    const { chatId, flowId } = req.body;
    if (!chatId || !flowId) {
      return res.status(400).json({ success: false, message: "chatId and flowId are required" });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) return res.status(404).json({ success: false, message: "Chat not found" });

    const flow = await ConversationFlow.findById(flowId);
    if (!flow) return res.status(404).json({ success: false, message: "Flow not found" });

    await flowService.ensureSession(chatId, flowId);
    return res.json({ success: true });
  } catch (err) {
    console.error("initFlow ERROR:", err?.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.nextAction = async (req, res) => {
  try {
    const { chatId } = req.params;
    const out = await flowService.getNext(chatId);

    if (!out.ok) {
      return res.status(400).json({ success: false, code: out.code, message: out.message });
    }

    // אם זו הודעת bot רגילה — נשמור בהיסטוריה
    if (!out.ended && out.action?.type === "message") {
      await pushEvent(chatId, { type: "bot", content: out.action.content });
    }

    return res.json({ success: true, ended: out.ended, action: out.action });
  } catch (err) {
    console.error("nextAction ERROR:", err?.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.answerAction = async (req, res) => {
  try {
    const { chatId } = req.params;
    const payload = req.body || {};

    // לשמור בהיסטוריה את מה שהמשתמש עשה
    if (payload.optionId) {
      await pushEvent(chatId, {
        type: "user",
        content: payload.label ? `CHOICE: ${payload.label}` : `CHOICE: ${payload.optionId}`,
        meta: { optionId: payload.optionId, label: payload.label || null },
      });
    } else if (payload.text) {
      await pushEvent(chatId, { type: "user", content: String(payload.text) });
    } else if (payload.attachmentId || payload.url) {
      await pushEvent(chatId, {
        type: "user",
        content: "ATTACHMENT",
        meta: { attachmentId: payload.attachmentId || null, url: payload.url || null, kind: payload.kind || null },
      });
    } else {
      // המשך/אישור ללא תוכן
      await pushEvent(chatId, { type: "user", content: "CONTINUE" });
    }

    const out = await flowService.answer(chatId, payload);
    if (!out.ok) {
      return res.status(400).json({ success: false, code: out.code, message: out.message });
    }

    return res.json({ success: true, ended: out.ended });
  } catch (err) {
    console.error("answerAction ERROR:", err?.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

