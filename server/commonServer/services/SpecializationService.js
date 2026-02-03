const SpecializationRepository = require("../repositories/SpecializationRepository");

class SpecializationService {
  async getAllSpecializations() {
    try {
      return await SpecializationRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת התמחויות: ${error.message}`);
    }
  }

  async addSpecialization(data) {
    try {
      if (!data.majorSpecialization || !data.majorSpecialization.trim()) {
        throw new Error('נדרש שם התמחות ראשית');
      }
      
      // Ensure subSpecializations is an array
      const specializationData = {
        majorSpecialization: data.majorSpecialization.trim(),
        subSpecializations: Array.isArray(data.subSpecializations) 
          ? data.subSpecializations.filter(ss => ss && ss.trim()).map(ss => ss.trim())
          : []
      };
      
      return await SpecializationRepository.create(specializationData);
    } catch (error) {
      throw error;
    }
  }

  async updateSpecialization(id, data) {
    try {
      const updateData = {};
      
      if (data.majorSpecialization !== undefined) {
        updateData.majorSpecialization = data.majorSpecialization.trim();
      }
      
      if (data.subSpecializations !== undefined) {
        updateData.subSpecializations = Array.isArray(data.subSpecializations)
          ? data.subSpecializations.filter(ss => ss && ss.trim()).map(ss => ss.trim())
          : [];
      }
      
      return await SpecializationRepository.update(id, updateData);
    } catch (error) {
      throw error;
    }
  }

  async deleteSpecialization(id) {
    try {
      return await SpecializationRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new SpecializationService();

