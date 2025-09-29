
// 🛠️ שכבת השירות Flow - כל הלוגיקה העסקית
const Flow = require('../../commonServer/models/flowModel');

// יצירת Flow חדש עם ולידציה מלאה
async function createFlowService(flowData) {
    if (!flowData.name || !flowData.description) {
        throw new Error('חסרים שדות חובה: name, description');
    }

    if (!flowData.id || flowData.id === "") {
        flowData.id = require('crypto').randomUUID();
    }

    if (!flowData.audience || !flowData.topic || !flowData.subTopic) {
        throw new Error('חסרים שדות חובה: audience, topic, subTopic');
    }

    if (flowData.actions && flowData.actions.length > 0) {
        validateActionsStructure(flowData.actions);
        validateHybridStructure(flowData.actions);
    }

    const exists = await Flow.findOne({ id: flowData.id });
    if (exists) {
        throw new Error('Flow עם ID זה כבר קיים במערכת');
    }

    const flowToSave = {
        ...flowData,
        createdBy: flowData.createdBy, // חשוב! קישור ישיר ל-User
        lastUpdated: new Date(),
        metadata: {
            ...flowData.metadata,
            createdBy: flowData.createdBy, // שיהיה גם במטאדאטה
            createdAt: flowData.metadata?.createdAt || new Date()
        }
    };

    const newFlow = await Flow.create(flowToSave);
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
    if (!flowId) throw new Error('חסר Flow ID');

    if (updateData.actions && updateData.actions.length > 0) {
        validateActionsStructure(updateData.actions);
        validateHybridStructure(updateData.actions);
    }

    const updatedFlow = await Flow.findOneAndUpdate(
        { id: flowId },
        { ...updateData, lastUpdated: new Date() },
        { new: true }
    );

    if (!updatedFlow) throw new Error('Flow לא נמצא');
    console.log(`✅ Flow עודכן בהצלחה: ${updatedFlow.name} (ID: ${updatedFlow.id})`);
    return updatedFlow;
}

async function getAllUserFlows(userId) {
    if (!userId) throw new Error('חסר User ID');

    // חיפוש כל ה-Flows לפי createdBy
    const userFlows = await Flow.find({ createdBy: userId });

    if (userFlows.length === 0) {
        console.log(`לא נמצאו Flows עבור המשתמש ${userId}`);
        return { message: 'לא נמצאו Flows עבור המשתמש', flows: [] };
    }

    console.log(`✅ נמצאו ${userFlows.length} Flows עבור המשתמש ${userId}`);
    return { message: 'Flows נמצאו בהצלחה', flows: userFlows };
}

async function getAllFlowsService(page = 1, limit = 10) {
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

function validateActionsStructure(actions) {
    if (!Array.isArray(actions)) throw new Error('Actions חייב להיות מערך');

    for (let i = 0; i < actions.length; i++) {
        const action = actions[i];
        if (!action.id || !action.type) throw new Error(`Action במיקום ${i} חסר שדות חובה`);
        if (!action.content) throw new Error(`Action במיקום ${i} חסר content`);

        if (action.type === 'choice') {
            if (!action.content.question) throw new Error(`Choice במיקום ${i} חסר שאלה`);
            if (!Array.isArray(action.content.options) || action.content.options.length === 0) {
                throw new Error(`Choice במיקום ${i} חסר אפשרויות`);
            }
            action.content.options.forEach((opt, idx) => {
                if (!opt.id || !opt.label) throw new Error(`אפשרות ${idx} ב־Choice ${i} חסרה`);
            });
        }
    }

    return true;
}

function validateHybridStructure(actions) {
    if (!Array.isArray(actions) || actions.length === 0) return true;
    for (const action of actions) {
        if (action.type === 'choice' && action.branches) {
            validateChoiceBranches(action);
        }
        if (action.parentId || action.nextActionId) {
            validateLegacyReferences(action, actions);
        }
    }
    console.log('✅ מבנה היברידי תקין');
    return true;
}

function validateChoiceBranches(choiceAction) {
    if (!choiceAction.content || !choiceAction.content.options) return;
    if (choiceAction.branches) {
        for (const option of choiceAction.content.options) {
            const branchActions = choiceAction.branches[option.id];
            if (branchActions && Array.isArray(branchActions)) {
                branchActions.forEach((a, i) => {
                    if (!a.id || !a.type || !a.content) {
                        throw new Error(`Branch action במיקום ${i} עבור אפשרות ${option.label} לא תקין`);
                    }
                });
            }
        }
    }
}

function validateLegacyReferences(action, allActions) {
    const ids = new Set(allActions.map(a => a.id));
    if (action.parentId && !ids.has(action.parentId)) {
        throw new Error(`parentId ${action.parentId} לא קיים`);
    }
    if (action.nextActionId && !ids.has(action.nextActionId)) {
        throw new Error(`nextActionId ${action.nextActionId} לא קיים`);
    }
}

async function searchFlowsByFilter(filter) {
    const query = {};
    if (filter.topic) query.topic = filter.topic;
    if (filter.subTopic) query.subTopic = filter.subTopic;
    if (filter.audience) query.audience = filter.audience;
    if (filter.createdBy) query['metadata.createdBy'] = filter.createdBy;
    if (filter.specialty) query['metadata.specialty'] = filter.specialty;

    return await Flow.find(query).sort({ updatedAt: -1 });
}

module.exports = {
    createFlowService,
    getFlowService,
    updateFlowService,
    getAllUserFlows,
    getAllFlowsService,
    deleteFlowService,
    validateActionsStructure,
    validateHybridStructure,
    searchFlowsByFilter
};
