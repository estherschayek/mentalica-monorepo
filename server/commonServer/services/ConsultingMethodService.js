const ConsultingMethodRepository = require("../repositories/ConsultingMethodRepository");

class ConsultingMethodService {
  async getAllConsultingMethod() {
    try {
      return await ConsultingMethodRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת שיטות היעוץ ${error.message}`);
    }
  }

  async getConsultingMethodById(id) {
    try {
      return await ConsultingMethodRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async addConsultingMethod(data) {
    try {
      if (!data.code || !data.nameHeb) {
        throw new Error('נדרשים שדות חובה: קוד ושם בעברית');
      }
      return await ConsultingMethodRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateConsultingMethod(id, data) {
    try {
      return await ConsultingMethodRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteConsultingMethod(id) {
    try {
      return await ConsultingMethodRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }

}

module.exports = new ConsultingMethodService();