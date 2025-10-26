const NeedRepository = require("../repositories/NeedRepository");

class NeedService {
  async getAllNeeds() {
    try {
      return await NeedRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת צרכים: ${error.message}`);
    }
  }

  async getNeedById(id) {
    try {
      return await NeedRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async addNeed(data) {
    try {
      if (!data.code || !data.nameHeb) {
        throw new Error("נדרשים שדות חובה: קוד ושם בעברית");
      }
      return await NeedRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateNeed(id, data) {
    try {
      return await NeedRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteNeed(id) {
    try {
      return await NeedRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new NeedService();
