const ChatBotInitializeRepository = require("../repositories/ChatBotInitializeRepository");
const Organization = require("../models/Organization");

class ChatBotInitializeService {
  async getAllChatBotInitializes() {
    try {
      return await ChatBotInitializeRepository.findAll();
    } catch (error) {
      throw new Error(`שגיאה בקבלת רשימת אתחולי צ'אטבוט: ${error.message}`);
    }
  }

  async getChatBotInitializeById(id) {
    try {
      return await ChatBotInitializeRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async getChatBotInitializeByOrganization(organizationId) {
    try {
      // Validate organization exists
      const organization = await Organization.findById(organizationId);
      if (!organization) {
        throw new Error('ארגון לא נמצא');
      }
      return await ChatBotInitializeRepository.findByOrganization(organizationId);
    } catch (error) {
      throw error;
    }
  }

  async addChatBotInitialize(data) {
    try {
      // Validate required fields
      const requiredFields = [
        'organizationName',
        'userDeclaration',
        'introduction',
        'anonymousExplanation',
        'birthExplanation',
        'genderExplanation',
        'languageExplanation'
      ];

      const missingFields = requiredFields.filter(field => !data[field]);
      if (missingFields.length > 0) {
        throw new Error(`נדרשים שדות חובה: ${missingFields.join(', ')}`);
      }

      // Validate organization exists
      const organization = await Organization.findById(data.organizationName);
      if (!organization) {
        throw new Error('ארגון לא נמצא');
      }

      return await ChatBotInitializeRepository.create(data);
    } catch (error) {
      throw error;
    }
  }

  async updateChatBotInitialize(id, data) {
    try {
      // If organizationName is being updated, validate it exists
      if (data.organizationName) {
        const organization = await Organization.findById(data.organizationName);
        if (!organization) {
          throw new Error('ארגון לא נמצא');
        }
      }

      return await ChatBotInitializeRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async deleteChatBotInitialize(id) {
    try {
      return await ChatBotInitializeRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new ChatBotInitializeService();

