const FixedText = require("../models/FixedText");

class FixedTextRepository {
  async create(data) {
    try {
      return await FixedText.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('טקסט קבוע עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת טקסט קבוע: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await FixedText.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש טקסטים קבועים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const fixedText = await FixedText.findById(id);
      if (!fixedText) {
        throw new Error('טקסט קבוע לא נמצא');
      }
      return fixedText;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה טקסט קבוע לא תקין');
      }
      throw new Error(`שגיאה בחיפוש טקסט קבוע: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await FixedText.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('טקסט קבוע לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה טקסט קבוע לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד הטקסט הקבוע כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון טקסט קבוע: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await FixedText.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('טקסט קבוע לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה טקסט קבוע לא תקין');
      }
      throw new Error(`שגיאה במחיקת טקסט קבוע: ${error.message}`);
    }
  }
}

module.exports = new FixedTextRepository();