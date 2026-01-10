const LanguageRepository = require("../repositories/LanguageRepository");

class LanguageService {
  async getAllLanguages() {
    try {
      return await LanguageRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת שפות: ${error.message}`);
    }
  }

  async addLanguage(data) {
    try {
      if (!data.code || !data.nameHeb || !data.nameEng) {
        throw new Error('נדרשים שדות חובה: קוד, שם בעברית ושם באנגלית');
      }
      return await LanguageRepository.create(data);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new LanguageService();