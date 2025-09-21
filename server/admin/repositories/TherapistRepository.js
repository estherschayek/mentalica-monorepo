const Therapist = require("../models/Therapist");

class TherapistRepository {
  async create(data) {
    try {
      return await Therapist.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('מטפל עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת מטפל: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Therapist.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש מטפלים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const therapist = await Therapist.findById(id);
      if (!therapist) {
        throw new Error('מטפל לא נמצא');
      }
      return therapist;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה מטפל לא תקין');
      }
      throw new Error(`שגיאה בחיפוש מטפל: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Therapist.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('מטפל לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה מטפל לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד המטפל כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון מטפל: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Therapist.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('מטפל לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה מטפל לא תקין');
      }
      throw new Error(`שגיאה במחיקת מטפל: ${error.message}`);
    }
  }
}

module.exports = new TherapistRepository();