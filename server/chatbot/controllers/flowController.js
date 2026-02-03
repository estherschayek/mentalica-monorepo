const { findMatchingFlows, findBestMatchingFlow } = require('../services/flowMatchingService');
const Chat = require("../../commonServer/models/Chat");
const ConversationFlow = require("../../commonServer/models/flowModel");
const flowService = require("../services/flowService");
const { queueVectorizeChat } = require("../services/vectorDbService");
const axios = require("axios");
const { generateOpenQuestionAiReply, buildPromptPayload, generateFullPrompt } = require("../services/aiOrchestratorService");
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
exports.getFlowByAgeGender = async (req, res) => {
    try {
        const { birthYear, gender, bestMatch = false } = req.body;
        
        // Validate required parameters
      
        
        console.log('🔍 Searching flows with:', { birthYear, gender, bestMatch });
        
        let result;
        if (bestMatch) {
            // Return the best matching flow
            result = await findBestMatchingFlow({ birthYear, gender });
            return res.status(200).json({ 
                success: true, 
                data: result,
                count: result ? 1 : 0
            });
        } else {
            // Return all matching flows
            result = await findMatchingFlows({ birthYear, gender });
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

    // If flow ended, update Chat status to "ended"
    if (out.ended) {
      try {
        const updateResult = await Chat.findByIdAndUpdate(
          chatId,
          { 
            $set: {
              status: "ended",
              end_time: new Date()
            }
          },
          { new: true }
        );
        if (updateResult) {
          console.log(`✅ Chat ${chatId} status updated to 'ended' (from nextAction)`);
          queueVectorizeChat(chatId, "nextAction");
        } else {
          console.warn(`⚠️ Chat ${chatId} not found when trying to update status to 'ended'`);
        }
      } catch (err) {
        console.error("❌ Error updating chat status to ended in nextAction:", err);
        // Don't fail the request if status update fails
      }
    }

    // Save ALL bot actions to history (questions, prompts, messages, etc.)
    if (!out.ended && out.action) {
      const action = out.action;
      let botContent = "";
      let meta = { actionType: action.type, actionId: action.id };
      
      // Format content based on action type
      if (action.type === "message") {
        botContent = typeof action.content === "string" 
          ? action.content 
          : action.content?.text || JSON.stringify(action.content || {});
      } else if (action.type === "choice") {
        const question = action.content?.question || action.content?.text || "בחר אפשרות";
        const options = action.content?.options || [];
        botContent = question;
        meta.options = options.map(opt => ({
          id: opt.id,
          label: opt.label || opt.text || opt.id
        }));
      } else if (action.type === "openQuestion") {
        botContent = action.content?.question || action.content?.text || "שאל שאלה פתוחה";
      } else if (action.type === "link") {
        botContent = action.content?.text || action.content?.question || "קישור";
        meta.url = action.content?.url || null;
      } else if (action.type === "uploadImage" || action.type === "uploadFile") {
        botContent = action.content?.caption || action.content?.text || "העלה קובץ";
        meta.uploadType = action.type;
        meta.imageUrl = action.content?.imageUrl || action.content?.url || null;
        meta.caption = action.content?.caption || action.content?.text || null;
      } else if (action.type === "endConversation") {
        botContent = typeof action.content === "string"
          ? action.content
          : action.content?.text || "סיימנו.";
      } else {
        // For any other action type, save the content as JSON
        botContent = typeof action.content === "string"
          ? action.content
          : JSON.stringify(action.content || {});
      }
      
      await pushEvent(chatId, { 
        type: "bot", 
        content: botContent,
        meta: meta
      });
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

    let aiMessage = null;
    if (payload.text) {
      try {
        aiMessage = await generateOpenQuestionAiReply({
          chatId,
          userAnswer: payload.text,
        });
        if (aiMessage) {
          await pushEvent(chatId, {
            type: "bot",
            content: String(aiMessage),
            meta: { actionType: "ai", source: "ai-agent-gen" },
          });
        }
      } catch (err) {
        console.warn("⚠️ AI orchestrator failed:", err.message);
      }
    }

    // If flow ended, update Chat status to "ended"
    if (out.ended) {
      try {
        const updateResult = await Chat.findByIdAndUpdate(
          chatId,
          { 
            $set: {
              status: "ended",
              end_time: new Date()
            }
          },
          { new: true }
        );
        if (updateResult) {
          console.log(`✅ Chat ${chatId} status updated to 'ended' (from answerAction)`);
          queueVectorizeChat(chatId, "answerAction");
        } else {
          console.warn(`⚠️ Chat ${chatId} not found when trying to update status to 'ended'`);
        }
      } catch (err) {
        console.error("❌ Error updating chat status to ended in answerAction:", err);
        // Don't fail the request if status update fails
      }
    }

    return res.json({ success: true, ended: out.ended, aiMessage });
  } catch (err) {
    console.error("answerAction ERROR:", err?.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.aiAnswer = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { text } = req.body || {};

    if (!chatId || !text) {
      return res.status(400).json({ success: false, message: "chatId and text are required" });
    }

    await pushEvent(chatId, { type: "user", content: String(text) });

    let aiMessage = null;
    try {
      aiMessage = await generateOpenQuestionAiReply({
        chatId,
        userAnswer: text,
      });
      if (aiMessage) {
        await pushEvent(chatId, {
          type: "bot",
          content: String(aiMessage),
          meta: { actionType: "ai", source: "ai-agent-gen" },
        });
      }
    } catch (err) {
      console.warn("⚠️ AI orchestrator failed (aiAnswer):", err.message);
    }

    return res.json({ success: true, aiMessage });
  } catch (err) {
    console.error("aiAnswer ERROR:", err?.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.aiAnswerStream = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { text } = req.body || {};

    if (!chatId || !text) {
      return res.status(400).json({ success: false, message: "chatId and text are required" });
    }

    await pushEvent(chatId, { type: "user", content: String(text) });

    const promptPayload = await buildPromptPayload({ chatId, userAnswer: text });
    if (!promptPayload) {
      return res.status(404).json({ success: false, message: "Chat or user not found" });
    }

    const fullPrompt = await generateFullPrompt(promptPayload);
    if (!fullPrompt) {
      return res.status(500).json({ success: false, message: "Failed to generate prompt" });
    }

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const streamRes = await axios.post(
      `${process.env.AI_AGENT_URL || "http://localhost:3001"}/api/chat/send-stream`,
      {
        userId: promptPayload.userId,
        message: String(fullPrompt),
        rawUserText: String(text),
        conversationId: promptPayload.conversationId,
        fullPrompt: String(fullPrompt),
      },
      { responseType: "stream", timeout: 0 }
    );

    let buffer = "";
    let fullText = "";

    streamRes.data.on("data", (chunk) => {
      const str = chunk.toString("utf8");
      buffer += str;
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith("data:")) {
          res.write(part + "\n\n");
          continue;
        }

        const raw = line.replace(/^data:\s*/, "");
        try {
          const payload = JSON.parse(raw);
          if (payload.token) {
            fullText += payload.token;
          }
          res.write(`data: ${JSON.stringify(payload)}\n\n`);
        } catch (err) {
          res.write(part + "\n\n");
        }
      }
    });

    streamRes.data.on("end", async () => {
      if (fullText) {
        try {
          await pushEvent(chatId, {
            type: "bot",
            content: String(fullText),
            meta: { actionType: "ai", source: "ai-agent-gen" },
          });
        } catch (err) {
          console.warn("⚠️ Failed saving streamed AI message:", err.message);
        }
      }
      res.end();
    });

    streamRes.data.on("error", (err) => {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    });
  } catch (err) {
    console.error("aiAnswerStream ERROR:", err?.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

