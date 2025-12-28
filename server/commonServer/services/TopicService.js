const TopicRepository = require("../repositories/TopicRepository");

class TopicService {
  async getAllTopics() {
    try {
      return await TopicRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת נושאים: ${error.message}`);
    }
  }

  async addTopic(data) {
    try {
      if (!data.topic || !data.topic.trim()) {
        throw new Error('נדרש שם נושא');
      }
      
      // Ensure subTopics is an array
      const topicData = {
        topic: data.topic.trim(),
        subTopics: Array.isArray(data.subTopics) 
          ? data.subTopics.filter(st => st && st.trim()).map(st => st.trim())
          : []
      };
      
      return await TopicRepository.create(topicData);
    } catch (error) {
      throw error;
    }
  }

  async updateTopic(id, data) {
    try {
      const updateData = {};
      
      if (data.topic !== undefined) {
        updateData.topic = data.topic.trim();
      }
      
      if (data.subTopics !== undefined) {
        updateData.subTopics = Array.isArray(data.subTopics)
          ? data.subTopics.filter(st => st && st.trim()).map(st => st.trim())
          : [];
      }
      
      return await TopicRepository.update(id, updateData);
    } catch (error) {
      throw error;
    }
  }

  async deleteTopic(id) {
    try {
      return await TopicRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new TopicService();

