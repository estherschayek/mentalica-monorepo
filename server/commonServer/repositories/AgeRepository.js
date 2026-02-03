const Age = require("../models/Age");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class AgeRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Age, 'Age');
      
      return await Age.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('טווח גילאים עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת טווח גילאים: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Age.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש טווחי גילאים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const age = await Age.findById(id);
      if (!age) {
        throw new Error('טווח גילאים לא נמצא');
      }
      return age;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה טווח גילאים לא תקין');
      }
      throw new Error(`שגיאה בחיפוש טווח גילאים: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Age.findByIdAndUpdate(id, data, { new: true, runValidators: true });
      if (!updated) {
        throw new Error('טווח גילאים לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה טווח גילאים לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד טווח הגילאים כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון טווח גילאים: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Age.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('טווח גילאים לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה טווח גילאים לא תקין');
      }
      throw new Error(`שגיאה במחיקת טווח גילאים: ${error.message}`);
    }
  }
}

module.exports = new AgeRepository();

