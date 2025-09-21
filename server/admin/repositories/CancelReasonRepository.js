const CancelReason = require("../models/CancelReason");

class CancelReasonRepository {
  async create(data) {
    try {
      return await CancelReason.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('סיבת ביטול עם קוד זה כבר קיימת במערכת');
      }
      throw new Error(`שגיאה ביצירת סיבת ביטול: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await CancelReason.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש סיבות ביטול: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const cancelReason = await CancelReason.findById(id);
      if (!cancelReason) {
        throw new Error('סיבת ביטול לא נמצאה');
      }
      return cancelReason;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סיבת ביטול לא תקין');
      }
      throw new Error(`שגיאה בחיפוש סיבת ביטול: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await CancelReason.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('סיבת ביטול לא נמצאה לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סיבת ביטול לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד סיבת הביטול כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון סיבת ביטול: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await CancelReason.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('סיבת ביטול לא נמצאה למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סיבת ביטול לא תקין');
      }
      throw new Error(`שגיאה במחיקת סיבת ביטול: ${error.message}`);
    }
  }
}

module.exports = new CancelReasonRepository();