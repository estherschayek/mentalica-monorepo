const StatsRepository = require("../repositories/StatsRepository");

class StatsService {
  async getStats() {
    try {
      const stats = await StatsRepository.findAll();
      return stats.length > 0 ? stats[0] : null;
    } catch (error) {
      throw new Error(`שגיאה בקבלת סטטיסטיקות: ${error.message}`);
    }
  }

  async updateStats(id, data) {
    try {
      return await StatsRepository.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  async getTherapistStats() {
    try {
      const stats = await this.getStats();
      if (!stats) {
        throw new Error('סטטיסטיקות לא נמצאו');
      }
      return {
        registered: stats.therapistsRegistered,
        approved: stats.therapistsApproved,
        allowedToRoute: stats.therapistsAllowedToRoute,
        pending: stats.therapistsPendingApproval
      };
    } catch (error) {
      throw new Error(`שגיאה בקבלת סטטיסטיקות מטפלים: ${error.message}`);
    }
  }

  async getUserStats() {
    try {
      const stats = await this.getStats();
      if (!stats) {
        throw new Error('סטטיסטיקות לא נמצאו');
      }
      return {
        withChat: stats.usersWithChat,
        withoutChat: stats.usersWithoutChat,
        avgWordsBeforeExit: stats.avgWordsBeforeExit
      };
    } catch (error) {
      throw new Error(`שגיאה בקבלת סטטיסטיקות משתמשים: ${error.message}`);
    }
  }

  async getVideoCallStats() {
    try {
      const stats = await this.getStats();
      if (!stats) {
        throw new Error('סטטיסטיקות לא נמצאו');
      }
      return stats.videoCalls;
    } catch (error) {
      throw new Error(`שגיאה בקבלת סטטיסטיקות שיחות וידאו: ${error.message}`);
    }
  }
}

module.exports = new StatsService();