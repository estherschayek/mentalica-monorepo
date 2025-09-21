const OrgUser = require("../models/OrgUser");

class OrgUserRepository {
  async create(data) {
    try {
      return await OrgUser.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('משתמש עם קוד זה כבר קיים במערכת');
      }
      throw new Error(`שגיאה ביצירת משתמש: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      return await OrgUser.find(filter);
    } catch (error) {
      throw new Error(`שגיאה בחיפוש משתמשים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const orgUser = await OrgUser.findById(id);
      if (!orgUser) {
        throw new Error('משתמש לא נמצא');
      }
      return orgUser;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה משתמש לא תקין');
      }
      throw new Error(`שגיאה בחיפוש משתמש: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await OrgUser.findByIdAndUpdate(id, data, { new: true });
      if (!updated) {
        throw new Error('משתמש לא נמצא לעדכון');
      }
      return updated;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה משתמש לא תקין');
      }
      if (error.code === 11000) {
        throw new Error('קוד המשתמש כבר קיים במערכת');
      }
      throw new Error(`שגיאה בעדכון משתמש: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await OrgUser.findByIdAndDelete(id);
      if (!deleted) {
        throw new Error('משתמש לא נמצא למחיקה');
      }
      return deleted;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new Error('מזהה משתמש לא תקין');
      }
      throw new Error(`שגיאה במחיקת משתמש: ${error.message}`);
    }
  }
}

module.exports = new OrgUserRepository();