const axios = require("axios");
const Chat = require("../../commonServer/models/Chat");
const User = require("../../commonServer/models/User");

const WEAVIATE_URL = process.env.WEAVIATE_URL || "http://localhost:8080";
const WEAVIATE_API_KEY = process.env.WEAVIATE_API_KEY || "";
const WEAVIATE_CLASS = process.env.WEAVIATE_CLASS || "ChatConversation";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const OPENAI_EMBED_MODEL = process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small";
const OPENAI_CLASSIFY_MODEL = process.env.OPENAI_CLASSIFY_MODEL || "gpt-4o-mini";
const OPENAI_CLASSIFY_ENABLED = process.env.OPENAI_CLASSIFY_ENABLED === "true";

const VECTORIZE_ENABLED = process.env.VECTORIZE_ENABLED !== "false";
const VECTOR_BATCH_LIMIT = Number(process.env.VECTOR_BATCH_LIMIT || 50);

let schemaEnsured = false;
let schemaEnsuring = null;

function buildHeaders(extra = {}) {
  const headers = { ...extra };
  if (WEAVIATE_API_KEY) {
    headers.Authorization = `Bearer ${WEAVIATE_API_KEY}`;
  }
  return headers;
}

function redactPII(text) {
  if (!text) return "";
  let out = text;
  // Emails
  out = out.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted_email]");
  // Phone numbers (basic)
  out = out.replace(/\+?\d[\d\s\-().]{7,}\d/g, "[redacted_phone]");
  return out;
}

function normalizeConversationText(chat) {
  if (!Array.isArray(chat?.chat_content)) return "";
  return chat.chat_content
    .map((item) => {
      const role = item?.type || item?.sender || "message";
      const content = item?.content ?? item?.text ?? item?.message ?? "";
      const clean = String(content).replace(/\s+/g, " ").trim();
      if (!clean) return "";
      return `${role}: ${clean}`;
    })
    .filter(Boolean)
    .join("\n");
}

function truncateText(text, maxLen = 12000) {
  if (!text) return "";
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen);
}

async function ensureWeaviateSchema() {
  if (schemaEnsured) return;
  if (schemaEnsuring) return schemaEnsuring;

  schemaEnsuring = (async () => {
    try {
      const schemaRes = await axios.get(`${WEAVIATE_URL}/v1/schema`, {
        headers: buildHeaders(),
        timeout: 10000,
      });
      const classes = schemaRes?.data?.classes || [];
      const exists = classes.some((c) => c.class === WEAVIATE_CLASS);

      if (!exists) {
        await axios.post(
          `${WEAVIATE_URL}/v1/schema`,
          {
            class: WEAVIATE_CLASS,
            vectorizer: "none",
            properties: [
              { name: "chatId", dataType: ["text"] },
              { name: "userId", dataType: ["text"] },
              { name: "topic", dataType: ["text"] },
              { name: "status", dataType: ["text"] },
              { name: "startedAt", dataType: ["date"] },
              { name: "endedAt", dataType: ["date"] },
              { name: "text", dataType: ["text"] },
              { name: "summary", dataType: ["text"] },
              { name: "disease", dataType: ["text"] },
              { name: "severity", dataType: ["text"] },
              { name: "severityScore", dataType: ["number"] },
              { name: "confidence", dataType: ["number"] },
            ],
          },
          { headers: buildHeaders({ "Content-Type": "application/json" }) }
        );
        console.log(`✅ Weaviate schema created: ${WEAVIATE_CLASS}`);
      }

      schemaEnsured = true;
    } catch (err) {
      console.error("❌ Weaviate schema ensure failed:", err?.message || err);
      schemaEnsured = false;
    } finally {
      schemaEnsuring = null;
    }
  })();

  return schemaEnsuring;
}

async function embedText(text) {
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const res = await axios.post(
    "https://api.openai.com/v1/embeddings",
    { model: OPENAI_EMBED_MODEL, input: text },
    {
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    }
  );

  const vector = res?.data?.data?.[0]?.embedding;
  if (!vector || !Array.isArray(vector)) {
    throw new Error("OpenAI embeddings returned no vector");
  }
  return vector;
}

async function classifyConversation(text) {
  if (!OPENAI_CLASSIFY_ENABLED) {
    return null;
  }
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const prompt = `
You are a clinical triage classifier for mental health intake chats.
Return a JSON object with keys:
  disease: one of ["depression","anxiety","loneliness","stress","trauma","anger","other"]
  severity: one of ["light","moderate","severe","very_severe"]
  severityScore: number between 0 and 1
  confidence: number between 0 and 1
  summary: short summary in 1-2 sentences
If unsure, use disease="other", severity="light", low confidence.
`;

  const res = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: OPENAI_CLASSIFY_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: prompt.trim() },
        { role: "user", content: text },
      ],
      temperature: 0.2,
    },
    {
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    }
  );

  const content = res?.data?.choices?.[0]?.message?.content;
  if (!content) return null;
  try {
    return JSON.parse(content);
  } catch (err) {
    console.warn("⚠️ Failed to parse classification JSON:", err?.message);
    return null;
  }
}

async function vectorizeChatById(chatId, source = "unknown") {
  if (!VECTORIZE_ENABLED) return;
  if (!WEAVIATE_URL) {
    console.warn("⚠️ WEAVIATE_URL not set, skipping vectorization");
    return;
  }

  const chat = await Chat.findById(chatId).lean();
  if (!chat) return;
  if (chat.vectorized_at) return;
  if (chat.status !== "ended") return;

  const rawText = normalizeConversationText(chat);
  if (!rawText) return;

  const text = truncateText(redactPII(rawText), 12000);

  try {
    await ensureWeaviateSchema();

    const classification = await classifyConversation(text);
    const summary = classification?.summary || text.slice(0, 800);

    const vector = await embedText(summary);

    const user = await User.findById(chat.user_id).lean();

    const payload = {
      class: WEAVIATE_CLASS,
      properties: {
        chatId: String(chat._id),
        userId: String(chat.user_id),
        topic: chat.topic || null,
        status: chat.status || "ended",
        startedAt: chat.start_time || chat.createdAt || new Date(),
        endedAt: chat.end_time || new Date(),
        text,
        summary,
        disease: classification?.disease || "other",
        severity: classification?.severity || "light",
        severityScore: typeof classification?.severityScore === "number" ? classification.severityScore : null,
        confidence: typeof classification?.confidence === "number" ? classification.confidence : null,
      },
      vector,
    };

    const res = await axios.post(`${WEAVIATE_URL}/v1/objects`, payload, {
      headers: buildHeaders({ "Content-Type": "application/json" }),
      timeout: 20000,
    });

    const vectorId = res?.data?.id || null;
    await Chat.updateOne(
      { _id: chat._id },
      { $set: { vectorized_at: new Date(), vectorized_id: vectorId, vectorized_error: null } }
    );

    console.log(`✅ Vectorized chat ${chatId} via ${source}`);
  } catch (err) {
    console.error("❌ Vectorization failed:", err?.message || err);
    await Chat.updateOne(
      { _id: chat._id },
      { $set: { vectorized_error: String(err?.message || err) } }
    );
  }
}

function queueVectorizeChat(chatId, source = "unknown") {
  if (!chatId) return;
  setImmediate(() => {
    vectorizeChatById(chatId, source).catch((err) => {
      console.error("❌ Vectorize queue error:", err?.message || err);
    });
  });
}

async function runBatchVectorize(options = {}) {
  if (!VECTORIZE_ENABLED) return { ok: false, reason: "disabled" };

  const limit = Number(options.limit || VECTOR_BATCH_LIMIT);
  const force = options.force === true || options.force === "true";
  const before = options.before ? new Date(options.before) : null;

  const query = { status: "ended" };
  if (!force) {
    query.vectorized_at = null;
  }
  if (before && !Number.isNaN(before.getTime())) {
    query.end_time = { $lte: before };
  }

  const chats = await Chat.find(query)
    .sort({ end_time: -1 })
    .limit(limit)
    .select({ _id: 1 })
    .lean();

  let success = 0;
  for (const item of chats) {
    try {
      await vectorizeChatById(item._id, "batch");
      success += 1;
    } catch (err) {
      // vectorizeChatById already logs + stores error
    }
  }

  return {
    ok: true,
    matched: chats.length,
    success,
    failed: chats.length - success,
  };
}

async function findSimilarChats(options = {}) {
  if (!WEAVIATE_URL) {
    throw new Error("WEAVIATE_URL is not set");
  }
  await ensureWeaviateSchema();

  const { chatId, text, limit = 5, filters = {}, excludeChatId = true } = options;

  let vectorText = text || "";
  if (!vectorText && chatId) {
    const chat = await Chat.findById(chatId).lean();
    if (!chat) return [];
    const rawText = normalizeConversationText(chat);
    vectorText = truncateText(redactPII(rawText), 12000);
  }

  if (!vectorText) return [];

  const vector = await embedText(vectorText);

  const whereFilters = [];
  if (filters.disease) {
    whereFilters.push({
      path: ["disease"],
      operator: "Equal",
      valueString: String(filters.disease),
    });
  }
  if (filters.severity) {
    whereFilters.push({
      path: ["severity"],
      operator: "Equal",
      valueString: String(filters.severity),
    });
  }

  const where =
    whereFilters.length === 0
      ? null
      : whereFilters.length === 1
        ? whereFilters[0]
        : { operator: "And", operands: whereFilters };

  const query = {
    query: `{
      Get {
        ${WEAVIATE_CLASS}(
          nearVector: { vector: [${vector.join(",")}] }
          limit: ${Number(limit)}
          ${where ? `where: ${JSON.stringify(where).replace(/"(\w+)":/g, "$1:")}` : ""}
        ) {
          chatId
          userId
          topic
          disease
          severity
          severityScore
          confidence
          summary
          _additional { id distance }
        }
      }
    }`,
  };

  const res = await axios.post(`${WEAVIATE_URL}/v1/graphql`, query, {
    headers: buildHeaders({ "Content-Type": "application/json" }),
    timeout: 20000,
  });

  const items = res?.data?.data?.Get?.[WEAVIATE_CLASS] || [];
  const filtered = excludeChatId
    ? items.filter((item) => item?.chatId !== String(chatId))
    : items;

  return filtered;
}

async function getVectorAggregates() {
  if (!WEAVIATE_URL) {
    throw new Error("WEAVIATE_URL is not set");
  }
  await ensureWeaviateSchema();

  const query = {
    query: `{
      Aggregate {
        diseaseAgg: ${WEAVIATE_CLASS}(groupBy: ["disease"]) {
          groupedBy { value }
          meta { count }
        }
        severityAgg: ${WEAVIATE_CLASS}(groupBy: ["severity"]) {
          groupedBy { value }
          meta { count }
        }
      }
    }`,
  };

  const res = await axios.post(`${WEAVIATE_URL}/v1/graphql`, query, {
    headers: buildHeaders({ "Content-Type": "application/json" }),
    timeout: 20000,
  });

  const aggregate = res?.data?.data?.Aggregate || {};
  return {
    byDisease: aggregate?.diseaseAgg || [],
    bySeverity: aggregate?.severityAgg || [],
  };
}

async function getVectorClusters() {
  if (!WEAVIATE_URL) {
    throw new Error("WEAVIATE_URL is not set");
  }
  await ensureWeaviateSchema();

  const query = {
    query: `{
      Aggregate {
        diseaseSeverityAgg: ${WEAVIATE_CLASS}(groupBy: ["disease","severity"]) {
          groupedBy { value }
          meta { count }
        }
      }
    }`,
  };

  const res = await axios.post(`${WEAVIATE_URL}/v1/graphql`, query, {
    headers: buildHeaders({ "Content-Type": "application/json" }),
    timeout: 20000,
  });

  const aggregate = res?.data?.data?.Aggregate || {};
  return {
    byDiseaseSeverity: aggregate?.diseaseSeverityAgg || [],
  };
}

module.exports = {
  vectorizeChatById,
  queueVectorizeChat,
  runBatchVectorize,
  findSimilarChats,
  getVectorAggregates,
  getVectorClusters,
};

