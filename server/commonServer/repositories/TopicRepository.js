const Topic = require("../models/Topic");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class TopicRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Topic, 'Topic');
      
      return await Topic.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('נושא עם שם זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת נושא: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Topic.find(filter).sort({ topic: 1 });
    } catch (error) {
      throw new Error(`שגיאה בחיפוש נושאים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const topic = await Topic.findById(id);
      if (!topic) {
        throw new Error('נושא לא נמצא');
      }
      return topic;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה נושא לא תקין');
      }
      throw new Error(`שגיאה בחיפוש נושא: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Topic.findByIdAndUpdate(id, data, { new: true, runValidators: true });
      if (!updated) {
        throw new Error('נושא לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה נושא לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('שם הנושא כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון נושא: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Topic.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('נושא לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה נושא לא תקין');
      }
      throw new Error(`שגיאה במחיקת נושא: ${error.message}`);
    }
  }
}

module.exports = new TopicRepository();

