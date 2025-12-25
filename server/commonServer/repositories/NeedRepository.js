const Need = require("../models/Need");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class NeedRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Need, 'Need');
      
      return await Need.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('צורך עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת צורך: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Need.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש צרכים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const need = await Need.findById(id);
      if (!need) {
        throw new Error('צורך לא נמצא');
      }
      return need;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה צורך לא תקין');
      }
      throw new Error(`שגיאה בחיפוש צורך: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Need.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('צורך לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה צורך לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד הצורך כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון צורך: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Need.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('צורך לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה צורך לא תקין');
      }
      throw new Error(`שגיאה במחיקת צורך: ${error.message}`);
    }
  }
}

module.exports = new NeedRepository();
