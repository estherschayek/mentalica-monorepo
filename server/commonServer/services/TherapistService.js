const TherapistRepository = require("../repositories/TherapistRepository");

class TherapistService {
  async getAllTherapists() {
    try {
      return await TherapistRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת מטפלים: ${error.message}`);
    }
  }

  async getTherapistById(id) {
    try {
      return await TherapistRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  // async addTherapist(data) {
  //   try {
  //     if (!data.code || !data.description || !data.mainSpecialty) {
  //       throw new Error('נדרשים שדות חובה: קוד, תיאור והתמחות ראשית');
  //     }
  //     return await TherapistRepository.create(data);
  //   } catch (error) {
  //     throw error;
  //   }
  // }

  async addTherapist(data) {
    try {
      data.role = 'therapist';
  
      const requiredFields = [
        'fullName',
        'email',
        'phone',
        'organisation',
        'education',
        'yearsOfExperience',
        'consultingMethod',
        'languages',
        'videoConsulting',
        'fullSessionPrice',
        'shortSessionPrice',
        'licenseNumber',
        'majorSpecialization',
        'secondSpecialization'
      ];
  
      const missingFields = requiredFields.filter(
        field => data[field] === undefined || data[field] === null || data[field] === ''
      );
  
      if (missingFields.length > 0) {
        throw new Error(`נדרשים שדות חובה למטפל: ${missingFields.join(', ')}`);
      }
  
      return await TherapistRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateTherapist(id, data) {
    try {
      return await TherapistRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteTherapist(id) {
    try {
      return await TherapistRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }

  async countTherapists() {
    try {
      const therapists = await TherapistRepository.findAll();
      return therapists.length;
    } catch (error) {
      throw new Error(`שגיאה בספירת מטפלים: ${error.message}`);
    }
  }
}

module.exports = new TherapistService();