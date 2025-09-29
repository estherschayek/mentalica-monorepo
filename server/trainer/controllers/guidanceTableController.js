// const { v4: uuidv4 } = require('uuid');
// const GuidanceTable = require('../../commonServer/models/flowRoutingAgentHelp');
// const emotions = require('../../commonServer/constants/emotions');
// const agentTypes = require('../../commonServer/constants/agentTypes');

// class GuidanceTableController {
  
//   async getOrCreateGuidanceTable(req, res) {
//     try {
//       const { therapistId, flowRouteId, therapistName, therapistCode, flowRouteName, flowRouteCode } = req.body;
      
//       // בדיקת נתונים נדרשים
//       if (!therapistId || !flowRouteId) {
//         return res.status(400).json({
//           success: false,
//           error: 'חסר מזהה מטפל או נתב שיחות',
//           isEmpty: false
//         });
//       }

//       // חיפוש טבלה קיימת
//       let guidanceTable = await GuidanceTable.findOne({
//         therapistId,
//         flowRouteId,
//         isActive: true
//       });

//       // אם לא קיימת - צור חדשה
//       if (!guidanceTable) {
//         guidanceTable = new GuidanceTable({
//           therapistId,
//           flowRouteId,
//           therapistName: therapistName || 'מטפל לא מוגדר',
//           therapistCode: therapistCode || 'T000',
//           flowRouteName: flowRouteName || 'נתב לא מוגדר',
//           flowRouteCode: flowRouteCode || 'F000',
//           rules: []
//         });
        
//         await guidanceTable.save();
//       }

//       // בדיקה אם הטבלה ריקה מכללים
//       const activeRules = guidanceTable.rules.filter(rule => rule.isActive);
      
//       res.status(200).json({
//         success: true, 
//         data: guidanceTable,
//         isEmpty: activeRules.length === 0,
//         message: activeRules.length === 0 ? 'לא נמצאו נתונים להצגה. אנא ודא שהוזנו נתונים או נסה שוב מאוחר יותר.' : null
//       });
//     } catch (error) {
//       console.error('Error in getOrCreateGuidanceTable:', error);
//       res.status(500).json({
//         success: false, 
//         error: 'אירעה בעיה בטעינת הנתונים. נסה לרענן את הדף או פנה לתמיכה.',
//         isEmpty: false
//       });
//     }
//   }

//   async addRule(req, res) {
//     try {
//       const { tableId } = req.params;
//       const { emotionPattern, agentType, agentResponse, keyWords } = req.body;
      
//       // בדיקת תקינות נתונים
//       if (!emotionPattern || !agentType || !agentResponse) {
//         return res.status(400).json({
//           success: false,
//           error: 'חסרים שדות חובה: רגש/מחשבה, סוכן ותגובת סוכן'
//         });
//       }

//       if (!keyWords || keyWords.length === 0 || keyWords.every(kw => !kw.trim())) {
//         return res.status(400).json({
//           success: false,
//           error: 'נדרשת לפחות מילת מפתח אחת'
//         });
//       }

//       // בדיקת ערכים תקינים מול enum
//       if (!emotions.includes(emotionPattern)) {
//         return res.status(400).json({
//           success: false,
//           error: 'רגש לא תקין. נא לבחור מהרשימה המוגדרת'
//         });
//       }

//       if (!agentTypes.includes(agentType)) {
//         return res.status(400).json({
//           success: false,
//           error: 'סוכן לא תקין. נא לבחור מהרשימה המוגדרת'
//         });
//       }

//       // מציאת הטבלה
//       const guidanceTable = await GuidanceTable.findById(tableId);
//       if (!guidanceTable) {
//         return res.status(404).json({
//           success: false,
//           error: 'טבלת כללים לא נמצאה'
//         });
//       }

//       // יצירת כלל חדש
//       const newRule = {
//         ruleId: uuidv4(),
//         emotionPattern,
//         keyWords: keyWords.filter(kw => kw.trim()),
//         agentType,
//         agentResponse,
//         isActive: true
//       };

//       // הוספת הכלל לטבלה
//       guidanceTable.rules.push(newRule);
//       await guidanceTable.save();

//       res.status(201).json({
//         success: true, 
//         data: newRule 
//       });
//     } catch (error) {
//       console.error('Error in addRule:', error);
//       res.status(500).json({
//         success: false,
//         error: 'שגיאה בהוספת כלל חדש'
//       });
//     }
//   }

//   async updateRule(req, res) {
//     try {
//       const { tableId, ruleId } = req.params;
//       const { emotionPattern, agentType, agentResponse, keyWords } = req.body;
      
//       // בדיקת תקינות נתונים
//       if (!emotionPattern || !agentType || !agentResponse) {
//         return res.status(400).json({
//           success: false,
//           error: 'חסרים שדות חובה: רגש/מחשבה, סוכן ותגובת סוכן'
//         });
//       }

//       if (!keyWords || keyWords.length === 0 || keyWords.every(kw => !kw.trim())) {
//         return res.status(400).json({
//           success: false,
//           error: 'נדרשת לפחות מילת מפתח אחת'
//         });
//       }

//       // בדיקת ערכים תקינים מול enum
//       if (!emotions.includes(emotionPattern)) {
//         return res.status(400).json({
//           success: false,
//           error: 'רגש לא תקין. נא לבחור מהרשימה המוגדרת'
//         });
//       }

//       if (!agentTypes.includes(agentType)) {
//         return res.status(400).json({
//           success: false,
//           error: 'סוכן לא תקין. נא לבחור מהרשימה המוגדרת'
//         });
//       }

//       // מציאת הטבלה ועדכון הכלל
//       const guidanceTable = await GuidanceTable.findById(tableId);
//       if (!guidanceTable) {
//         return res.status(404).json({
//           success: false,
//           error: 'טבלת כללים לא נמצאה'
//         });
//       }

//       const ruleIndex = guidanceTable.rules.findIndex(rule => rule.ruleId === ruleId);
//       if (ruleIndex === -1) {
//         return res.status(404).json({
//           success: false,
//           error: 'כלל לא נמצא'
//         });
//       }

//       // עדכון הכלל
//       guidanceTable.rules[ruleIndex] = {
//         ...guidanceTable.rules[ruleIndex],
//         emotionPattern,
//         keyWords: keyWords.filter(kw => kw.trim()),
//         agentType,
//         agentResponse
//       };

//       await guidanceTable.save();

//       res.status(200).json({
//         success: true, 
//         data: guidanceTable.rules[ruleIndex]
//       });
//     } catch (error) {
//       console.error('Error in updateRule:', error);
//       res.status(500).json({
//         success: false,
//         error: 'שגיאה בעדכון הכלל'
//       });
//     }
//   }

//   async cancelRule(req, res) {
//     try {
//       const { tableId, ruleId } = req.params;
      
//       if (!tableId || !ruleId) {
//         return res.status(400).json({
//           success: false,
//           error: 'חסר מזהה טבלה או כלל'
//         });
//       }

//       const guidanceTable = await GuidanceTable.findById(tableId);
//       if (!guidanceTable) {
//         return res.status(404).json({
//           success: false,
//           error: 'טבלת כללים לא נמצאה'
//         });
//       }

//       const ruleIndex = guidanceTable.rules.findIndex(rule => rule.ruleId === ruleId);
//       if (ruleIndex === -1) {
//         return res.status(404).json({
//           success: false,
//           error: 'כלל לא נמצא'
//         });
//       }

//       guidanceTable.rules[ruleIndex].isActive = false;
//       await guidanceTable.save();

//       res.status(200).json({
//         success: true,
//         message: 'הכלל בוטל בהצלחה'
//       });
//     } catch (error) {
//       console.error('Error in cancelRule:', error);
//       res.status(500).json({
//         success: false,
//         error: 'שגיאה בביטול הכלל'
//       });
//     }
//   }

//   async getActiveRules(req, res) {
//     try {
//       const { tableId } = req.params;
      
//       const guidanceTable = await GuidanceTable.findById(tableId);
//       if (!guidanceTable) {
//         return res.status(404).json({
//           success: false,
//           error: 'טבלת כללים לא נמצאה'
//         });
//       }

//       const activeRules = guidanceTable.rules.filter(rule => rule.isActive);

//       res.status(200).json({
//         success: true, 
//         data: { rules: activeRules }
//       });
//     } catch (error) {
//       console.error('Error in getActiveRules:', error);
//       res.status(500).json({
//         success: false,
//         error: 'שגיאה בקבלת הכללים'
//       });
//     }
//   }

//   getDropdownOptions(req, res) {
//     console.log(`Emotions: ${emotions} AgentTypes:${agentTypes}`)
//     try {
//       res.status(200).json({ 
//         success: true, 
//         data: {
//           emotions: emotions,
//           agentTypes: agentTypes
//         }
//       });
//     } catch (error) {
//       console.error('Error in getDropdownOptions:', error);
//       res.status(500).json({
//         success: false,
//         error: 'שגיאה בקבלת אפשרויות הרשימות'
//       });
//     }
//   }
// }

// module.exports = new GuidanceTableController();

const { v4: uuidv4 } = require('uuid');
const GuidanceTable = require('../../commonServer/models/flowRoutingAgentHelp');
const emotions = require('../../commonServer/constants/emotions');
const agentTypes = require('../../commonServer/constants/agentTypes');

class GuidanceTableController {
  
  async getOrCreateGuidanceTable(req, res) {
    console.log('📥 [getOrCreateGuidanceTable] Request body:', req.body);
    try {
      const { therapistId, flowRouteId, therapistName, therapistCode, flowRouteName, flowRouteCode } = req.body;
      
      // בדיקת נתונים נדרשים
      if (!therapistId || !flowRouteId) {
        console.warn('⚠️ חסרים מזהים חובה:', { therapistId, flowRouteId });
        return res.status(400).json({
          success: false,
          error: 'חסר מזהה מטפל או נתב שיחות',
          isEmpty: false
        });
      }

      console.log('🔍 מחפש טבלה קיימת עם:', { therapistId, flowRouteId });
      let guidanceTable = await GuidanceTable.findOne({
        therapistId,
        flowRouteId,
        isActive: true
      });
      console.log('📄 תוצאה ממסד הנתונים:', guidanceTable);

      // אם לא קיימת - צור חדשה
      if (!guidanceTable) {
        console.log('🆕 לא נמצאה טבלה, נוצר חדשה...');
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
        console.log('💾 טבלה חדשה נשמרה:', guidanceTable);
      }

      const activeRules = guidanceTable.rules.filter(rule => rule.isActive);
      console.log(`📋 נמצאו ${activeRules.length} כללים פעילים`);

      res.status(200).json({
        success: true, 
        data: guidanceTable,
        isEmpty: activeRules.length === 0,
        message: activeRules.length === 0 ? 'לא נמצאו נתונים להצגה. אנא ודא שהוזנו נתונים או נסה שוב מאוחר יותר.' : null
      });
    } catch (error) {
      console.error('❌ שגיאה בפונקציה getOrCreateGuidanceTable:', error);
      res.status(500).json({
        success: false, 
        error: 'אירעה בעיה בטעינת הנתונים. נסה לרענן את הדף או פנה לתמיכה.',
        isEmpty: false
      });
    }
  }

  async addRule(req, res) {
    console.log('📥 [addRule] Request params:', req.params);
    console.log('📥 [addRule] Request body:', req.body);
    try {
      const { tableId } = req.params;
      const { emotionPattern, agentType, agentResponse, keyWords } = req.body;

      if (!emotionPattern || !agentType || !agentResponse) {
        console.warn('⚠️ חסרים שדות חובה:', { emotionPattern, agentType, agentResponse });
        return res.status(400).json({
          success: false,
          error: 'חסרים שדות חובה: רגש/מחשבה, סוכן ותגובת סוכן'
        });
      }

      if (!keyWords || keyWords.length === 0 || keyWords.every(kw => !kw.trim())) {
        console.warn('⚠️ מילות מפתח לא תקינות:', keyWords);
        return res.status(400).json({
          success: false,
          error: 'נדרשת לפחות מילת מפתח אחת'
        });
      }

      console.log('🧠 בדיקה מול enums:', { emotions, agentTypes });
      if (!emotions.includes(emotionPattern)) {
        console.warn('⚠️ רגש לא תקין:', emotionPattern);
        return res.status(400).json({
          success: false,
          error: 'רגש לא תקין. נא לבחור מהרשימה המוגדרת'
        });
      }

      if (!agentTypes.includes(agentType)) {
        console.warn('⚠️ סוכן לא תקין:', agentType);
        return res.status(400).json({
          success: false,
          error: 'סוכן לא תקין. נא לבחור מהרשימה המוגדרת'
        });
      }

      console.log('🔍 מחפש טבלה לפי tableId:', tableId);
      const guidanceTable = await GuidanceTable.findById(tableId);
      console.log('📄 תוצאה ממסד הנתונים:', guidanceTable);

      if (!guidanceTable) {
        console.error('❌ טבלה לא נמצאה לפי tableId');
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      const newRule = {
        ruleId: uuidv4(),
        emotionPattern,
        keyWords: keyWords.filter(kw => kw.trim()),
        agentType,
        agentResponse,
        isActive: true
      };
      console.log('🆕 כלל חדש:', newRule);

      guidanceTable.rules.push(newRule);
      await guidanceTable.save();
      console.log('💾 כלל נשמר בטבלה:', guidanceTable._id);

      res.status(201).json({
        success: true, 
        data: newRule 
      });
    } catch (error) {
      console.error('❌ שגיאה בפונקציה addRule:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בהוספת כלל חדש'
      });
    }
  }

  async updateRule(req, res) {
    console.log('📥 [updateRule] Request params:', req.params);
    console.log('📥 [updateRule] Request body:', req.body);
    try {
      const { tableId, ruleId } = req.params;
      const { emotionPattern, agentType, agentResponse, keyWords } = req.body;

      console.log('🔍 מחפש טבלה לפי tableId:', tableId);
      const guidanceTable = await GuidanceTable.findById(tableId);
      console.log('📄 טבלה שנמצאה:', guidanceTable);

      if (!guidanceTable) {
        console.error('❌ טבלה לא נמצאה');
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      const ruleIndex = guidanceTable.rules.findIndex(rule => rule.ruleId === ruleId);
      console.log('🔢 אינדקס של הכלל לעדכון:', ruleIndex);
      if (ruleIndex === -1) {
        console.error('❌ כלל לא נמצא');
        return res.status(404).json({
          success: false,
          error: 'כלל לא נמצא'
        });
      }

      guidanceTable.rules[ruleIndex] = {
        ...guidanceTable.rules[ruleIndex],
        emotionPattern,
        keyWords: keyWords.filter(kw => kw.trim()),
        agentType,
        agentResponse
      };

      await guidanceTable.save();
      console.log('💾 כלל עודכן בהצלחה');

      res.status(200).json({
        success: true, 
        data: guidanceTable.rules[ruleIndex]
      });
    } catch (error) {
      console.error('❌ שגיאה בפונקציה updateRule:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בעדכון הכלל'
      });
    }
  }

  async cancelRule(req, res) {
    console.log('📥 [cancelRule] Request params:', req.params);
    try {
      const { tableId, ruleId } = req.params;

      const guidanceTable = await GuidanceTable.findById(tableId);
      console.log('📄 טבלה שנמצאה:', guidanceTable);

      if (!guidanceTable) {
        console.error('❌ טבלה לא נמצאה');
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      const ruleIndex = guidanceTable.rules.findIndex(rule => rule.ruleId === ruleId);
      console.log('🔢 אינדקס של הכלל לביטול:', ruleIndex);
      if (ruleIndex === -1) {
        console.error('❌ כלל לא נמצא');
        return res.status(404).json({
          success: false,
          error: 'כלל לא נמצא'
        });
      }

      guidanceTable.rules[ruleIndex].isActive = false;
      await guidanceTable.save();
      console.log('🛑 כלל בוטל בהצלחה');

      res.status(200).json({
        success: true,
        message: 'הכלל בוטל בהצלחה'
      });
    } catch (error) {
      console.error('❌ שגיאה בפונקציה cancelRule:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בביטול הכלל'
      });
    }
  }

  async getActiveRules(req, res) {
    console.log('📥 [getActiveRules] Request params:', req.params);
    try {
      const { tableId } = req.params;

      const guidanceTable = await GuidanceTable.findById(tableId);
      console.log('📄 טבלה שנמצאה:', guidanceTable);

      if (!guidanceTable) {
        console.error('❌ טבלה לא נמצאה');
        return res.status(404).json({
          success: false,
          error: 'טבלת כללים לא נמצאה'
        });
      }

      const activeRules = guidanceTable.rules.filter(rule => rule.isActive);
      console.log(`📋 נמצאו ${activeRules.length} כללים פעילים`);

      res.status(200).json({
        success: true, 
        data: { rules: activeRules }
      });
    } catch (error) {
      console.error('❌ שגיאה בפונקציה getActiveRules:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בקבלת הכללים'
      });
    }
  }

  getDropdownOptions(req, res) {
    console.log('📥 [getDropdownOptions] קריאה התקבלה');
    console.log(`📋 Emotions:`, emotions);
    console.log(`📋 AgentTypes:`, agentTypes);
    try {
      res.status(200).json({ 
        success: true, 
        data: {
          emotions: emotions,
          agentTypes: agentTypes
        }
      });
    } catch (error) {
      console.error('❌ שגיאה בפונקציה getDropdownOptions:', error);
      res.status(500).json({
        success: false,
        error: 'שגיאה בקבלת אפשרויות הרשימות'
      });
    }
  }
}

module.exports = new GuidanceTableController();
