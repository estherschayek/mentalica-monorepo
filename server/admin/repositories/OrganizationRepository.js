const Organization = require("../../commonServer/models/Organization");

class OrganizationRepository {
  async create(data) {
    try {
      return await Organization.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('ארגון עם קוד זה כבר קיים במערכת');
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