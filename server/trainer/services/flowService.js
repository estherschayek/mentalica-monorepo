
// 🛠️ שכבת השירות Flow - כל הלוגיקה העסקית
const Flow = require('../../commonServer/models/flowModel');
const { validateChoiceBusinessRules } = require("../validators/choiceBusinessValidator");
const { normalizeActionsFromClient } = require("../utils/flowNormalizer");

// יצירת Flow חדש עם ולידציה מלאה
async function createFlowService(flowData) {

     console.log("Server: createFlowService called with data:", flowData);
   

    if (!flowData.id || flowData.id === "") {
        flowData.id = require('crypto').randomUUID();
    }

    if (flowData.actions) {
      
      // 1. נרמול והזרקת parentId לכל עומק
      flowData.actions = normalizeActionsFromClient(flowData.actions);
      // 2. אימות עסקי רק על choiceים
      flowData.actions.forEach(a => {
        validateChoiceBusinessRules(a); // 👈 מריץ רק אם זה choice
      });
    }
   
    if (!flowData.name || !flowData.description) {
        throw new Error('חסרים שדות חובה: name, description');
    }

    if (!flowData.audience || !flowData.topic || !flowData.subTopic) {
        throw new Error('חסרים שדות חובה: audience, topic, subTopic');
    }

    const exists = await Flow.findOne({ id: flowData.id });
    if (exists) {
        throw new Error('Flow עם ID זה כבר קיים במערכת');
    }

    const newFlow = await Flow.create(flowData);
    console.log(`✅ Flow נוצר בהצלחה: ${newFlow.name} (ID: ${newFlow.id})`);
    return newFlow;
}

async function getFlowService(flowId) {
    if (!flowId) throw new Error('חסר Flow ID');
    const flow = await Flow.findOne({ id: flowId });
    if (!flow) throw new Error('Flow לא נמצא');
    return flow;
}

async function updateFlowService(flowId, updateData) {
    console.log("Server: updateFlowService called with id:", flowId, "and data:", updateData);
    if (!flowId) throw new Error('חסר Flow ID');
    
    if (Array.isArray(updateData.actions)) {
          // 1. normalization + הזרקת parentId
    updateData.actions = normalizeActionsFromClient(updateData.actions);

    // 2. Validator עסקי רק על choiceים
    updateData.actions.forEach(action => validateChoiceBusinessRules(action));  
    }
   
    const updatedFlow = await Flow.findOneAndUpdate(
        { id: flowId },
        { ...updateData, lastUpdated: new Date() },
        { new: true }
    );
    console.log("Server: updatedFlow returned:", updatedFlow ? updatedFlow.actions?.length : null);

    if (!updatedFlow) throw new Error('Flow לא נמצא');
    console.log(`✅ Flow עודכן בהצלחה: ${updatedFlow.name} (ID: ${updatedFlow.id})`);
    return updatedFlow;
}

async function getAllUserFlows(userId) {
    if (!userId) throw new Error('חסר User ID');

    // חיפוש כל ה-Flows לפי createdBy
    const userFlows = await Flow.find({ createdBy: userId }).sort({ updatedAt: -1 });

    if (userFlows.length === 0) {
        console.log(`לא נמצאו Flows עבור המשתמש ${userId}`);
        return { message: 'לא נמצאו Flows עבור המשתמש', flows: [] };
    }

    console.log(`✅ נמצאו ${userFlows.length} Flows עבור המשתמש ${userId}`);
    return { message: 'Flows נמצאו בהצלחה', flows: userFlows };
}

async function getAllFlowsService(page = 1, limit = 20) {
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const flows = await Flow.find().skip(skip).limit(limitNum);
    const total = await Flow.countDocuments();

    return {
        flows,
        pagination: {
            current: pageNum,
            pages: Math.ceil(total / limitNum),
            total,
            limit: limitNum
        }
    };
}

async function deleteFlowService(flowId) {
    if (!flowId) throw new Error('חסר Flow ID');
    const deletedFlow = await Flow.findOneAndDelete({ id: flowId });
    if (!deletedFlow) throw new Error('Flow לא נמצא');
    console.log(`🗑️ Flow נמחק: ${deletedFlow.name} (ID: ${deletedFlow.id})`);
    return { message: 'Flow נמחק בהצלחה', deletedFlow };
}

async function searchFlowsByFilter(filter) {
    const query = {};
    
    // Topic matching: flow.topic equals mainTopic OR flow.topic includes mainTopic (case-insensitive)
    if (filter.topic || filter.mainTopic) {
        const topicValue = filter.topic || filter.mainTopic;
        query.topic = { $regex: topicValue, $options: 'i' };
    }
    
    // SubTopic matching: flow.subTopic equals subTopic OR flow.subTopic includes subTopic (case-insensitive)
    if (filter.subTopic || filter.subtopic) {
        const subTopicValue = filter.subTopic || filter.subtopic;
        query.subTopic = { $regex: subTopicValue, $options: 'i' };
    }
    
    // Audience matching: both gender and age must be included in the flow's audience
    // When both are provided, both must be present in the audience string
    if (filter.gender || filter.age) {
        const audienceConditions = [];
        
        if (filter.gender) {
            audienceConditions.push({ audience: { $regex: filter.gender, $options: 'i' } });
        }
        
        if (filter.age) {
            audienceConditions.push({ audience: { $regex: filter.age, $options: 'i' } });
        }
        
        // Use $and to ensure all audience conditions are met
        if (audienceConditions.length > 0) {
            if (audienceConditions.length === 1) {
                // Single condition, add directly
                query.audience = audienceConditions[0].audience;
            } else {
                // Multiple conditions, use $and
                query.$and = query.$and || [];
                query.$and.push(...audienceConditions);
            }
        }
    }

    console.log('🔍 Search query:', JSON.stringify(query, null, 2));
    const results = await Flow.find(query).sort({ updatedAt: -1 });
    console.log(`✅ Found ${results.length} flows matching criteria`);
    return results;
}

module.exports = {
    createFlowService,
    getFlowService,
    updateFlowService,
    getAllUserFlows,
    getAllFlowsService,
    deleteFlowService,
    searchFlowsByFilter
};
