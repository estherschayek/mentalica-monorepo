const GenderRepository = require("../repositories/GenderRepository");

class GenderService {
  async getAllGenders() {
    try {
      return await GenderRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת מגדרים: ${error.message}`);
    }
  }

  async addGender(data) {
    try {
      if ( !data.nameHeb) {
        throw new Error('נדרש שם');
      }
      return await GenderRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateGender(id, data) {
    try {
      return await GenderRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteGender(id) {
    try {
      return await GenderRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new GenderService();