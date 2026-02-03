const axios = require("axios");
const Chat = require("../../commonServer/models/Chat");
const User = require("../../commonServer/models/User");
const FlowSession = require("../../commonServer/models/FlowSession");
const ConversationFlow = require("../../commonServer/models/flowModel");

const AI_AGENT_URL = process.env.AI_AGENT_URL || "http://localhost:3001";
const AI_AGENT_TIMEOUT_MS = Number(process.env.AI_AGENT_TIMEOUT_MS || 60000);

function buildRecentHistoryText(chat) {
  const items = Array.isArray(chat.chat_content) ? chat.chat_content : [];
  return items
    .slice(-10)
    .map((item) => {
      const role = item.type === "bot" ? "assistant" : "user";
      const text = item.content || item.text || "";
      return `${role}: ${String(text)}`;
    })
    .filter(Boolean)
    .join("\n");
}

function getUserAge(user) {
  const birthYear = user?.birthYear;
  if (!birthYear || Number.isNaN(Number(birthYear))) return "לא צוין";
  const year = new Date().getFullYear();
  return Math.max(0, year - Number(birthYear));
}

async function getFlowRouteName(chatId) {
  try {
    const session = await FlowSession.findOne({ chatId, status: "active" });
    if (!session) return null;
    const flow = await ConversationFlow.findById(session.flowId);
    return flow?.name || flow?.id || null;
  } catch (err) {
    console.warn("⚠️ Failed to resolve flow route name:", err.message);
    return null;
  }
}

async function buildPromptPayload({ chatId, userAnswer }) {
  if (!chatId || !userAnswer) return null;

  const chat = await Chat.findById(chatId);
  if (!chat) return null;

  const user = await User.findById(chat.user_id);
  const flowRouteName = (await getFlowRouteName(chatId)) || chat.router_used || chat.topic || "default";

  return {
    userId: String(chat.user_id),
    conversationId: String(chatId),
    flowRouteName,
    clientData: {
      gender: user?.gender || "לא צוין",
      age: getUserAge(user),
      nickname: user?.nickname || "",
      recentHistoryText: buildRecentHistoryText(chat),
      userAnswer: String(userAnswer),
      emotionPattern: chat.topic || "כללי",
    },
  };
}

async function generateFullPrompt(promptPayload) {
  if (!promptPayload) return null;
  const promptRes = await axios.post(
    `${AI_AGENT_URL}/api/chat/prompts/generate-full`,
    {
      flowRouteName: promptPayload.flowRouteName,
      conversationId: promptPayload.conversationId,
      clientData: promptPayload.clientData,
    },
    { timeout: AI_AGENT_TIMEOUT_MS }
  );
  return promptRes?.data?.prompt || null;
}

async function generateOpenQuestionAiReply({ chatId, userAnswer }) {
  if (!chatId || !userAnswer) return null;

  const startedAt = Date.now();
  const promptPayload = await buildPromptPayload({ chatId, userAnswer });
  if (!promptPayload) return null;

  const fullPrompt = await generateFullPrompt(promptPayload);
  const promptMs = Date.now() - startedAt;
  if (!fullPrompt) return null;

  const llmStart = Date.now();
  const aiRes = await axios.post(
    `${AI_AGENT_URL}/api/chat/send`,
    {
      userId: promptPayload.userId,
      message: String(fullPrompt),
      rawUserText: String(userAnswer),
      conversationId: promptPayload.conversationId,
      fullPrompt: String(fullPrompt),
    },
    { timeout: AI_AGENT_TIMEOUT_MS }
  );
  const llmMs = Date.now() - llmStart;
  const totalMs = Date.now() - startedAt;
  console.log("⏱️ AI orchestrator timings (ms):", {
    prompt: promptMs,
    llm: llmMs,
    total: totalMs,
  });

  return aiRes?.data?.response || null;
}

module.exports = {
  buildPromptPayload,
  generateFullPrompt,
  generateOpenQuestionAiReply,
};

