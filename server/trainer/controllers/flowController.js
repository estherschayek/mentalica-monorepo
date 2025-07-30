// 📦 מייבא את שכבת השירות שמכילה את הלוגיקה העסקית
const flowService = require('../services/flowService');

/**
 * 🔍 חיפוש שיחות לפי סינון
 */
const searchFlows = async (req, res) => {
  try {
    const filters = req.body; // topic, subTopic, audience, etc.
    const result = await flowService.searchFlowsByFilter(filters);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('❌ שגיאה בחיפוש שיחות:', error.message);
    res.status(500).json({ success: false, error: 'שגיאה בשרת', details: error.message });
  }
};

/**
 * ➕ יצירת שיחה חדשה
 */
const createFlow = async (req, res) => {
  try {
    const newFlow = await flowService.createFlowService(req.body);
    res.status(201).json({ success: true, message: 'Flow נשמר בהצלחה', data: newFlow });
  } catch (error) {
    console.error('❌ שגיאה ביצירת Flow:', error.message);
    res.status(400).json({ success: false, error: error.message });
  }
};

/**
 * 📄 שליפת שיחה לפי ID
 */
const getFlowById = async (req, res) => {
  try {
    const flow = await flowService.getFlowService(req.params.id);
    res.status(200).json({ success: true, data: flow });
  } catch (error) {
    console.error('❌ שגיאה בשליפת Flow:', error.message);
    res.status(404).json({ success: false, error: error.message });
  }
};

/**
 * ✏️ עדכון שיחה קיימת (PUT)
 */
const updateFlow = async (req, res) => {
  try {
    const updated = await flowService.updateFlowService(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Flow עודכן בהצלחה', data: updated });
  } catch (error) {
    console.error('❌ שגיאה בעדכון Flow:', error.message);
    res.status(400).json({ success: false, error: error.message });
  }
};

/**
 * 🗑️ מחיקת שיחה
 */
const deleteFlow = async (req, res) => {
  try {
    const result = await flowService.deleteFlowService(req.params.id);
    res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    console.error('❌ שגיאה במחיקת Flow:', error.message);
    res.status(404).json({ success: false, error: error.message });
  }
};

/**
 * 📄 שליפת כל השיחות עם פגינציה
 */
const getAllFlows = async (req, res) => {
  try {
    const result = await flowService.getAllFlowsService(req.query.page, req.query.limit);
    res.status(200).json({
      success: true,
      data: result.flows,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('❌ שגיאה בשליפת כל השיחות:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  searchFlows,
  createFlow,
  getFlowById,
  updateFlow,
  deleteFlow,
  getAllFlows
};
