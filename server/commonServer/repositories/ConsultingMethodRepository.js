const Consulting = require("../models/ConsultingMethod");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class ConsultingMethodRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Consulting, 'ConsultingMethod');
      
      return await Consulting.create(data);
    } catch (error) {
      if (error.code === 11000) {
        // MongoDB duplicate key error - find which field caused it
        const duplicateField = error.keyPattern ? Object.keys(error.keyPattern)[0] : 'unknown';
        const duplicateValue = error.keyValue ? error.keyValue[duplicateField] : 'unknown';
        console.error('Duplicate key error details:', {
          field: duplicateField,
          value: duplicateValue,
          keyPattern: error.keyPattern,
          keyValue: error.keyValue,
          fullError: error
        });
        
        // Special handling for code field (old index that should be removed)
        if (duplicateField === 'code') {
          throw new Error('שגיאה: קיים אינדקס ישן על שדה "code" במסד הנתונים. יש להסיר אותו ידנית או לנסות שוב (האינדקס יוסר אוטומטית בנסיון הבא).');
        }
        
        throw new Error(`ארגון עם ${duplicateField === 'nameHeb' ? 'שם בעברית' : duplicateField} "${duplicateValue}" כבר קיים במערכת`);
      }
      throw new Error(`שגיאה ביצירת שיטת יעוץ ${error.message}`);
    }
  }

  async create(data) {
    try {
      return await Consulting.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('שיטת יעוץ עם קוד זה כבר קיימת במערכת');
      }
      throw new Error(`שגיאה ביצירת שיטת יעוץ ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Consulting.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש שיטות יעוץ ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const consultingMethods= await Consulting.findById(id);
      if (!consultingMethods) {
        throw new Error('שיטת יעוץ לא נמצאה');
      }
      return consultingMethods;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה שיטת יעוץ לא תקין');
      }
      throw new Error(`שגיאה בחיפוש שיטת יעוץ ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Consulting.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('שיטת יעוץ לא נמצאה לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה שיטת יעוץ לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד השיטה כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון שיטת יעוץ ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Consulting.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('שיטת יעוץ לא נמצאה למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה שיטת יעוץ לא תקין');
      }
      throw new Error(`שגיאה במחיקת שיטת יעוץ ${error.message}`);
    }
  }
}

module.exports = new ConsultingMethodRepository();