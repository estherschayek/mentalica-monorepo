const Gender = require("../models/Gender");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class GenderRepository {
  async create(data) {
    try {
        // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Gender, 'Gender');
      
      return await Gender.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('מגדר עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת מגדר: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Gender.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש מגדרים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const gender = await Gender.findById(id);
      if (!gender) {
        throw new Error('מגדר לא נמצא');
      }
      return gender;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה מגדר לא תקין');
      }
      throw new Error(`שגיאה בחיפוש מגדר: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Gender.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('מגדר לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה מגדר לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד המגדר כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון מגדר: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Gender.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('מגדר לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה מגדר לא תקין');
      }
      throw new Error(`שגיאה במחיקת מגדר: ${error.message}`);
    }
  }
}

module.exports = new GenderRepository();