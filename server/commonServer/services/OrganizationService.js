const OrganizationRepository = require("../repositories/OrganizationRepository");

class OrganizationService {
  async getAllOrganizations() {
    try {
      return await OrganizationRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת ארגונים: ${error.message}`);
    }
  }

  async getOrganizationById(id) {
    try {
      return await OrganizationRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async addOrganization(data) {
    try {
      if (!data.code || !data.nameHeb) {
        throw new Error('נדרשים שדות חובה: קוד ושם בעברית');
      }
      return await OrganizationRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateOrganization(id, data) {
    try {
      return await OrganizationRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteOrganization(id) {
    try {
      return await OrganizationRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }

  async getInactiveOrganizations() {
    try {
      return await OrganizationRepository.findAll({
        membersInactiveYear: { $gt: 0 }
      });
    } catch (error) {
      throw new Error(`שגיאה בקבלת ארגונים לא פעילים: ${error.message}`);
    }
  }
}

module.exports = new OrganizationService();