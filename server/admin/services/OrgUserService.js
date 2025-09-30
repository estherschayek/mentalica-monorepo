const OrgUserRepository = require("../repositories/OrgUserRepository");

class OrgUserService {
  async getAllUsers() {
    try {
      return await OrgUserRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת משתמשים: ${error.message}`);
    }
  }

  async getUserById(id) {
    try {
      return await OrgUserRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async addUser(data) {
    try {
      if (!data.code || !data.firstName || !data.lastName) {
        throw new Error('נדרשים שדות חובה: קוד, שם פרטי ושם משפחה');
      }
      return await OrgUserRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateUser(id, data) {
    try {
      return await OrgUserRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteUser(id) {
    try {
      return await OrgUserRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }

  async getUsersByOrganization(orgCode) {
    try {
      if (!orgCode) {
        throw new Error('קוד ארגון נדרש');
      }
      return await OrgUserRepository.findAll({ orgCode });
    } catch (error) {
      throw new Error(`שגיאה בחיפוש משתמשים לפי ארגון: ${error.message}`);
    }
  }
}

module.exports = new OrgUserService();