const ChatBotInitialize = require('../models/ChatBotInitialize');

class ChatBotInitializeRepository {
  async create(data) {
    try {
      return await ChatBotInitialize.create(data);
    } catch (error) {
      if (error.name === 'ValidationError') {
        throw new Error(`שגיאת ולידציה ביצירת אתחול צ'אטבוט: ${error.message}`);
      }
      throw new Error(`שגיאה ביצירת אתחול צ'אטבוט: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await ChatBotInitialize.find(filter).populate('organizationName');
    } catch (error) {
      throw new Error(`שגיאה בחיפוש אתחולי צ'אטבוט: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const chatbotInit = await ChatBotInitialize.findById(id).populate('organizationName');
      if (!chatbotInit) {
        throw new Error('אתחול צ\'אטבוט לא נמצא');
      }
      return chatbotInit;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה אתחול צ\'אטבוט לא תקין');
      }
      throw new Error(`שגיאה בחיפוש אתחול צ'אטבוט: ${error.message}`);
    }
  }

  async findByOrganization(organizationId) {
    try {
      return await ChatBotInitialize.find({ organizationName: organizationId }).populate('organizationName');
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה ארגון לא תקין');
      }
      throw new Error(`שגיאה בחיפוש אתחולי צ'אטבוט לפי ארגון: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await ChatBotInitialize.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate('organizationName');
      if (!updated) {
        throw new Error('אתחול צ\'אטבוט לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה אתחול צ\'אטבוט לא תקין');
      }
      if (error.name === 'ValidationError') {
        throw new Error(`שגיאת ולידציה בעדכון אתחול צ'אטבוט: ${error.message}`);
      }
      throw new Error(`שגיאה בעדכון אתחול צ'אטבוט: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await ChatBotInitialize.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('אתחול צ\'אטבוט לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה אתחול צ\'אטבוט לא תקין');
      }
      throw new Error(`שגיאה במחיקת אתחול צ'אטבוט: ${error.message}`);
    }
  }
}

module.exports = new ChatBotInitializeRepository();

