const AgeRepository = require("../repositories/AgeRepository");

class AgeService {
  async getAllAges() {
    try {
      return await AgeRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת טווחי גילאים: ${error.message}`);
    }
  }

  async addAge(data) {
    try {
      if (!data.range) {
        throw new Error('נדרש טווח גילאים');
      }
      return await AgeRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateAge(id, data) {
    try {
      return await AgeRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteAge(id) {
    try {
      return await AgeRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AgeService();

