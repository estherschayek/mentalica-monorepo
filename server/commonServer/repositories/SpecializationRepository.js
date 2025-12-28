const Specialization = require("../models/Specialization");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class SpecializationRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Specialization, 'Specialization');
      
      return await Specialization.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('התמחות ראשית עם שם זה כבר קיימת במערכת');
      }
      throw new Error(`שגיאה ביצירת התמחות: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Specialization.find(filter).sort({ majorSpecialization: 1 });
    } catch (error) {
      throw new Error(`שגיאה בחיפוש התמחויות: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const specialization = await Specialization.findById(id);
      if (!specialization) {
        throw new Error('התמחות לא נמצאה');
      }
      return specialization;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה התמחות לא תקין');
      }
      throw new Error(`שגיאה בחיפוש התמחות: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Specialization.findByIdAndUpdate(id, data, { new: true, runValidators: true });
      if (!updated) {
        throw new Error('התמחות לא נמצאה לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה התמחות לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('שם ההתמחות הראשית כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון התמחות: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Specialization.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('התמחות לא נמצאה למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה התמחות לא תקין');
      }
      throw new Error(`שגיאה במחיקת התמחות: ${error.message}`);
    }
  }
}

module.exports = new SpecializationRepository();

