const CancelReasonRepository = require("../repositories/CancelReasonRepository");

class CancelReasonService {
  async getAllReasons() {
    try {
      return await CancelReasonRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת סיבות ביטול: ${error.message}`);
    }
  }

  async addReason(data) {
    try {
      if (!data.code || !data.reason) {
        throw new Error('נדרשים שדות חובה: קוד וסיבה');
      }
      return await CancelReasonRepository.create(data);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new CancelReasonService();