const ActionType = require("../models/ActionType");

class ActionTypeRepository {
  async create(data) {
    try {
      return await ActionType.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('סוג פעולה עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת סוג פעולה: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await ActionType.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש סוגי פעולות: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const actionType = await ActionType.findById(id);
      if (!actionType) {
        throw new Error('סוג פעולה לא נמצא');
      }
      return actionType;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סוג פעולה לא תקין');
      }
      throw new Error(`שגיאה בחיפוש סוג פעולה: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await ActionType.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('סוג פעולה לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סוג פעולה לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד סוג הפעולה כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון סוג פעולה: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await ActionType.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('סוג פעולה לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סוג פעולה לא תקין');
      }
      throw new Error(`שגיאה במחיקת סוג פעולה: ${error.message}`);
    }
  }
}

module.exports = new ActionTypeRepository();