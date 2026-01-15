const {
  runBatchVectorize,
  findSimilarChats,
  getVectorAggregates,
} = require("../services/vectorDbService");

exports.reindexVectors = async (req, res) => {
  try {
    const { limit, before, force } = req.body || {};
    const result = await runBatchVectorize({ limit, before, force });
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error("reindexVectors ERROR:", err?.message || err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

exports.findSimilar = async (req, res) => {
  try {
    const { chatId, text, limit, filters, excludeChatId } = req.body || {};
    const items = await findSimilarChats({
      chatId,
      text,
      limit,
      filters,
      excludeChatId,
    });
    return res.json({ success: true, data: items });
  } catch (err) {
    console.error("findSimilar ERROR:", err?.message || err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

exports.vectorStats = async (_req, res) => {
  try {
    const stats = await getVectorAggregates();
    return res.json({ success: true, data: stats });
  } catch (err) {
    console.error("vectorStats ERROR:", err?.message || err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

