const Organization = require("../models/Organization");
const { removeCodeIndexOnce } = require("../utils/indexUtils");

class OrganizationRepository {
  async create(data) {
    try {
      // Remove old code index if it exists (only runs once, then cached)
      await removeCodeIndexOnce(Organization, 'Organization');
      
      return await Organization.create(data);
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
      throw new Error(`שגיאה ביצירת ארגון: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await Organization.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש ארגונים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const organization = await Organization.findById(id);
      if (!organization) {
        throw new Error('ארגון לא נמצא');
      }
      return organization;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה ארגון לא תקין');
      }
      throw new Error(`שגיאה בחיפוש ארגון: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await Organization.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('ארגון לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה ארגון לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד הארגון כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון ארגון: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await Organization.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('ארגון לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה ארגון לא תקין');
      }
      throw new Error(`שגיאה במחיקת ארגון: ${error.message}`);
    }
  }
}

module.exports = new OrganizationRepository();