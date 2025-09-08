const FixedTextRepository = require("../repositories/FixedTextRepository");

class FixedTextService {
  async getTextByCode(code) {
    try {
      if (!code) {
        throw new Error('קוד טקסט נדרש');
      }
      const results = await FixedTextRepository.findAll({ code });
      return results.length > 0 ? results[0] : null;
    } catch (error) {
      throw new Error(`שגיאה בחיפוש טקסט לפי קוד: ${error.message}`);
    }
  }

  async addText(data) {
    try {
      if (!data.code || !data.title || !data.content) {
        throw new Error('נדרשים שדות חובה: קוד, כותרת ותוכן');
      }
      return await FixedTextRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateText(id, data) {
    try {
      return await FixedTextRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new FixedTextService();