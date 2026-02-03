const Trait = require("../models/Traits");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class TraitRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Trait, 'Trait');
      
      return await Trait.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('תכונה עם קוד זה כבר קיימת במערכת');
      }
      throw new Error(`שגיאה ביצירת תכונה: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Trait.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש תכונות: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const trait = await Trait.findById(id);
      if (!trait) {
        throw new Error('תכונה לא נמצאה');
      }
      return trait;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה תכונה לא תקין');
      }
      throw new Error(`שגיאה בחיפוש תכונה: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Trait.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('תכונה לא נמצאה לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה תכונה לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד התכונה כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון תכונה: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Trait.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('תכונה לא נמצאה למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה תכונה לא תקין');
      }
      throw new Error(`שגיאה במחיקת תכונה: ${error.message}`);
    }
  }
}

module.exports = new TraitRepository();
