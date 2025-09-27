// תיקון: שימוש במשתני סביבה נכונים עבור React
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api/trainer';

class GuidanceTableService {
  
  async makeRequest(url, options = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // יצירת או קבלת טבלת כללים
  async getOrCreateTable(tableData) {
    return await this.makeRequest('/guidance-table', {
      method: 'POST',
      body: JSON.stringify(tableData)
    });
  }

  // הוספת כלל חדש
  async addRule(tableId, ruleData) {
    return await this.makeRequest(`/guidance-table/${tableId}/rules`, {
      method: 'POST',
      body: JSON.stringify(ruleData)
    });
  }

  // עדכון כלל קיים
  async updateRule(tableId, ruleId, ruleData) {
    return await this.makeRequest(`/guidance-table/${tableId}/rules/${ruleId}`, {
      method: 'PUT',
      body: JSON.stringify(ruleData)
    });
  }

  // ביטול כלל
  async cancelRule(tableId, ruleId) {
    return await this.makeRequest(`/guidance-table/${tableId}/rules/${ruleId}`, {
      method: 'DELETE'
    });
  }

  // קבלת כללים פעילים
  async getActiveRules(tableId) {
    return await this.makeRequest(`/guidance-table/${tableId}/rules`);
  }

  // קבלת אפשרויות לרשימות נפתחות
  async getDropdownOptions() {
    return await this.makeRequest('/guidance-table/dropdown-options');
  }
}

export const guidanceTableAPI = new GuidanceTableService();