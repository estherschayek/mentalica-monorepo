// utils/flowNormalizer.js

function normalizeActionsFromClient(actions, parentId = null) {
    return actions.map(action => {
      const normAction = {
        ...action,
        parentId: parentId, // אם null → זה action ראשי בלי אבא
      };
      
      if (action.branches) {
        // Map או Object? הפוך ל-Map תמיד
        const branchesMap = action.branches instanceof Map 
          ? action.branches 
          : new Map(Object.entries(action.branches));
  
        normAction.branches = new Map(
          Array.from(branchesMap.entries()).map(([optionId, branchActions]) => [
            optionId,
            normalizeActionsFromClient(branchActions, action.id)
          ])
        );
      }
  
      return normAction;
    });
  }
  
  module.exports = { normalizeActionsFromClient };
  