const EmotionRepository = require("../repositories/EmotionRepository");

class EmotionService {
  async getAllEmotions() {
    try {
      const emotions = await EmotionRepository.findAll();
      console.log("Retrieved all emotions successfully"+  emotions);
      return emotions;
      
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת רגשות: ${error.message}`);
    }
  }

  async getEmotionById(id) {
    try {
      return await EmotionRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async addEmotion(data) {
    try {
      if (!data.code || !data.nameHeb) {
        throw new Error("נדרשים שדות חובה: קוד ושם בעברית");
      }
      return await EmotionRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateEmotion(id, data) {
    try {
      return await EmotionRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteEmotion(id) {
    try {
      return await EmotionRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new EmotionService();
