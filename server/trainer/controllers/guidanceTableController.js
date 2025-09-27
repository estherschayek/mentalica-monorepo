const { v4: uuidv4 } = require('uuid');
const GuidanceTable = require('../../commonServer/models/flowRoutingAgentHelp');

class GuidanceTableController {
  
  async getOrCreateGuidanceTable(req, res) {
    try {
      const { therapistId, flowRouteId, therapistName, therapistCode, flowRouteName, flowRouteCode } = req.body;
      
      // בדיקת נתונים נדרשים
      if (!therapistId || !flowRouteId) {
        return res.status(400).json({
          success: false,
          error: 'חסר מזהה מטפל או נתב שיחות'
        });
      }

      // חיפוש טבלה קיימת
      let guidanceTable = await GuidanceTable.findOne({
        therapistId,
        flowRouteId,
        isActive: true
      });

      // אם לא קיימת - צור חדשה
      if (!guidanceTable) {
        guidanceTable = new GuidanceTable({
          therapistId,
          flowRouteId,
          therapistName: therapistName || 'מטפל לא מוגדר',
          therapistCode: therapistCode || 'T000',
          flowRouteName: flowRouteName || 'נתב לא מוגדר',
          flowRouteCode: flowRouteCode || 'F000',
          rules: []
        });
        
        await guidanceTable.save();
      }
      
      res.status(200).json({
        success: true, 
        data: guidanceTable
      });
    } catch (error) {
      console.error('Error in getOrCreateGuidanceTable:', error);
      res.status(500).json({
        success: false, 
        error: 'שגיאה בשרת - לא ניתן לטעון את הטבלה'
      });
    }
  }

  async addRule(req, res) {
    try {
      const { tableId } = req.params;
      const { emotionPattern, agentType, agentResponse, keyWords } = req.body;
      
      // בדיקת תקינות נתונים
      if (!emotionPattern || !agentType || !agentResponse) {
        return res.status(400).json({
          success: false,
          error: 'חסרים שדות חובה: רגש/מחשבה, סוכן ותגובת סוכן'
        });
      }

      if (!keyWords || keyWords.length === 0 || keyWords.every(kw => !kw.trim())) {
        return res.status(400).json({
          success: false,
          error: 'נדרשת לפחות מילת מפתח אחת'
        });
      }

      // מציאת הטבלה
      const guidanceTable = await GuidanceTable.findById(tableId);
      if (!guidanceTable) {
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      // יצירת כלל חדש
      const newRule = {
        ruleId: uuidv4(), // שימוש ב-UUID
        emotionPattern,
        keyWords: keyWords.filter(kw => kw.trim()),
        agentType,
        agentResponse,
        isActive: true
      };

      // הוספת הכלל לטבלה
      guidanceTable.rules.push(newRule);
      await guidanceTable.save();

      res.status(201).json({
        success: true, 
        data: newRule 
      });
    } catch (error) {
      console.error('Error in addRule:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בהוספת כלל חדש'
      });
    }
  }

  async updateRule(req, res) {
    try {
      const { tableId, ruleId } = req.params;
      const { emotionPattern, agentType, agentResponse, keyWords } = req.body;
      
      // בדיקת תקינות נתונים
      if (!emotionPattern || !agentType || !agentResponse) {
        return res.status(400).json({
          success: false,
          error: 'חסרים שדות חובה: רגש/מחשבה, סוכן ותגובת סוכן'
        });
      }

      if (!keyWords || keyWords.length === 0 || keyWords.every(kw => !kw.trim())) {
        return res.status(400).json({
          success: false,
          error: 'נדרשת לפחות מילת מפתח אחת'
        });
      }

      // מציאת הטבלה ועדכון הכלל
      const guidanceTable = await GuidanceTable.findById(tableId);
      if (!guidanceTable) {
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      const ruleIndex = guidanceTable.rules.findIndex(rule => rule.ruleId === ruleId);
      if (ruleIndex === -1) {
        return res.status(404).json({
          success: false,
          error: 'כלל לא נמצא'
        });
      }

      // עדכון הכלל
      guidanceTable.rules[ruleIndex] = {
        ...guidanceTable.rules[ruleIndex],
        emotionPattern,
        keyWords: keyWords.filter(kw => kw.trim()),
        agentType,
        agentResponse
      };

      await guidanceTable.save();

      res.status(200).json({
        success: true, 
        data: guidanceTable.rules[ruleIndex]
      });
    } catch (error) {
      console.error('Error in updateRule:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בעדכון הכלל'
      });
    }
  }

  async cancelRule(req, res) {
    try {
      const { tableId, ruleId } = req.params;
      
      if (!tableId || !ruleId) {
        return res.status(400).json({
          success: false,
          error: 'חסר מזהה טבלה או כלל'
        });
      }

      // מציאת הטבלה
      const guidanceTable = await GuidanceTable.findById(tableId);
      if (!guidanceTable) {
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      // מציאת הכלל וביטולו (soft delete)
      const ruleIndex = guidanceTable.rules.findIndex(rule => rule.ruleId === ruleId);
      if (ruleIndex === -1) {
        return res.status(404).json({
          success: false,
          error: 'כלל לא נמצא'
        });
      }

      guidanceTable.rules[ruleIndex].isActive = false;
      await guidanceTable.save();

      res.status(200).json({
        success: true,
        message: 'הכלל בוטל בהצלחה'
      });
    } catch (error) {
      console.error('Error in cancelRule:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בביטול הכלל'
      });
    }
  }

  async getActiveRules(req, res) {
    try {
      const { tableId } = req.params;
      
      const guidanceTable = await GuidanceTable.findById(tableId);
      if (!guidanceTable) {
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      // החזרת כללים פעילים בלבד
      const activeRules = guidanceTable.rules.filter(rule => rule.isActive);

      res.status(200).json({
        success: true, 
        data: { rules: activeRules }
      });
    } catch (error) {
      console.error('Error in getActiveRules:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בקבלת הכללים'
      });
    }
  }

  getDropdownOptions(req, res) {
    try {
      res.status(200).json({ 
        success: true, 
        data: {
          emotions: [
            'כעס', 'עצב', 'חרדה', 'שמחה', 'פחד', 'בלבול', 'תסכול',
            'תקווה', 'אכזבה', 'גאווה', 'בושה', 'אשמה', 'קנאה', 'חרטה',
            'דכאון', 'לחץ', 'בדידות', 'עייפות רגשית'
          ],
          agentTypes: [
            'מקשיב', 'מטפל', 'יועץ', 'תומך', 'מנחה', 'מרגיע',
            'מעודד', 'מאתגר', 'מפרט', 'מסכם', 'מתחקר'
          ]
        }
      });
    } catch (error) {
      console.error('Error in getDropdownOptions:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בקבלת אפשרויות הרשימות'
      });
    }
  }
}

module.exports = new GuidanceTableController();