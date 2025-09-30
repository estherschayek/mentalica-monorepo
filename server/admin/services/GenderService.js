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
      if (!data.code || !data.name) {
        throw new Error('נדרשים שדות חובה: קוד ושם');
      }
      return await GenderRepository.create(data);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new GenderService();