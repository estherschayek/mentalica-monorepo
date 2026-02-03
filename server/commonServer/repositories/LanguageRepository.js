const Language = require("../models/Language");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class LanguageRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Language, 'Language');
      
      return await Language.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('שפה עם קוד זה כבר קיימת במערכת');
      }
      throw new Error(`שגיאה ביצירת שפה: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Language.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש שפות: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const language = await Language.findById(id);
      if (!language) {
        throw new Error('שפה לא נמצאה');
      }
      return language;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה שפה לא תקין');
      }
      throw new Error(`שגיאה בחיפוש שפה: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Language.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('שפה לא נמצאה לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה שפה לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד השפה כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון שפה: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Language.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('שפה לא נמצאה למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה שפה לא תקין');
      }
      throw new Error(`שגיאה במחיקת שפה: ${error.message}`);
    }
  }
}

module.exports = new LanguageRepository();