const TraitRepository = require("../repositories/TraitRepository");

class TraitService {
  async getAllTraits() {
    try {
      return await TraitRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת תכונות: ${error.message}`);
    }
  }

  async getTraitById(id) {
    try {
      return await TraitRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async addTrait(data) {
    try {
      if (!data.code || !data.nameHeb) {
        throw new Error("נדרשים שדות חובה: קוד ושם בעברית");
      }
      return await TraitRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateTrait(id, data) {
    try {
      return await TraitRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteTrait(id) {
    try {
      return await TraitRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new TraitService();
