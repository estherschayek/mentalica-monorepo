const Emotion = require("../models/Emotion");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class EmotionRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Emotion, 'Emotion');
      
      return await Emotion.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('רגש עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת רגש: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      const emotionsFromRepo = await Emotion.find(filter);
      console.log("Retrieved emotions:", emotionsFromRepo);
      return emotionsFromRepo;
    } catch (error) {
      throw new Error(`שגיאה בחיפוש רגשות: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const emotion = await Emotion.findById(id);
      if (!emotion) {
        throw new Error('רגש לא נמצא');
      }
      return emotion;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה רגש לא תקין');
      }
      throw new Error(`שגיאה בחיפוש רגש: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Emotion.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('רגש לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה רגש לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד הרגש כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון רגש: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Emotion.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('רגש לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה רגש לא תקין');
      }
      throw new Error(`שגיאה במחיקת רגש: ${error.message}`);
    }
  }
}

module.exports = new EmotionRepository();
