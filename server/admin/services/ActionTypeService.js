const ActionTypeRepository = require("../repositories/ActionTypeRepository");

class ActionTypeService {
  async getAllActionTypes() {
    try {
      return await ActionTypeRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת סוגי פעולות: ${error.message}`);
    }
  }

  async addActionType(data) {
    try {
      if (!data.code || !data.name || !data.type) {
        throw new Error('נדרשים שדות חובה: קוד, שם וסוג');
      }
      return await ActionTypeRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateActionType(id, data) {
    try {
      return await ActionTypeRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteActionType(id) {
    try {
      return await ActionTypeRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new ActionTypeService();