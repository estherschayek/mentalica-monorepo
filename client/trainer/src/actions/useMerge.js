function mergeBranches(existingBranches = {}, newBranches = {}) {
    const merged = { ...existingBranches };
  
    for (const optionId in newBranches) {
      if (!merged[optionId]) {
        // אין ענף כזה → להוסיף חדש
        merged[optionId] = newBranches[optionId];
        continue;
      }
  
      // יש ענף כזה → למזג את רשימת הפעולות
      const existingList = merged[optionId] || [];
      const newList = newBranches[optionId] || [];
  
      const mergedList = [...existingList];
  
      newList.forEach(action => {
        if (!existingList.some(a => a.id === action.id)) {
          mergedList.push(action); // הוספת אקשן חדש בלי לדרוס
        }
      });
  
      merged[optionId] = mergedList;
    }
  
    return merged;
}

function mergeSingleAction(existingActions = [], newAction) {
    const index = existingActions.findIndex(a => a.id === newAction.id);
  
    if (index === -1) {
      // אקשן חדש
      return [...existingActions, newAction];
    }
  
    // לא לדרוס — למזג רק מה שבאמת שונה
    const existing = existingActions[index];
  
    const merged = {
      ...existing,
      ...newAction,
      branches: mergeBranches(existing.branches, newAction.branches)
    };
  
    const updated = [...existingActions];
    updated[index] = merged;
    return updated;
}

export const useMerge= () => {


const mergeActions= (existingActions = [], incomingActions = []) => {
    let merged = [...existingActions];
  
    incomingActions.forEach(action => {
      merged = mergeSingleAction(merged, action);
    });
  
    return merged;
}
   return {
    mergeActions
   }; 
};
