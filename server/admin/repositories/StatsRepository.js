const Stats = require("../models/Stats");

class StatsRepository {
  async create(data) {
    try {
      return await Stats.create(data);
    } catch (error) {
      throw new Error(`שגיאה ביצירת סטטיסטיקות: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Stats.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש סטטיסטיקות: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const stats = await Stats.findById(id);
      if (!stats) {
        throw new Error('סטטיסטיקות לא נמצאו');
      }
      return stats;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סטטיסטיקות לא תקין');
      }
      throw new Error(`שגיאה בחיפוש סטטיסטיקות: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Stats.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('סטטיסטיקות לא נמצאו לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סטטיסטיקות לא תקין');
      }
      throw new Error(`שגיאה בעדכון סטטיסטיקות: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Stats.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('סטטיסטיקות לא נמצאו למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה סטטיסטיקות לא תקין');
      }
      throw new Error(`שגיאה במחיקת סטטיסטיקות: ${error.message}`);
    }
  }
}

module.exports = new StatsRepository();