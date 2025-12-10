// This file contains pure, non-stateful helper functions for traversing the flow tree.
import { v4 as uuid } from 'uuid';

// Recursive function to find a choice action by ID
// export const findChoiceActionById = (actions, actionId) => {
//     for (const action of actions) {
//         if (action.id === actionId) return action;
//         if (action.type === 'choice' && action.branches) {
//             for (const branchKey in action.branches) {
//                 const found = findChoiceActionById(action.branches[branchKey], actionId);
//                 if (found) return found;
//             }
//         }
//     }
//     return null;
// };

  // פונקציה עזר למציאת choice action
  export const findChoiceActionById = (actions, id) => {
    for (let action of actions) {
      if (action.id === id) return action;
  
      if (action.branches) {
        // תמיכה ב-Map ובאובייקט רגיל
        if (action.branches instanceof Map) {
          for (let [branchId, branchActions] of action.branches.entries()) {
            const found = findChoiceActionById(branchActions, id);
            if (found) return found;
          }
        } else {
          for (let branchId in action.branches) {
            const found = findChoiceActionById(action.branches[branchId], id);
            if (found) return found;
          }
        }
      }
    }
    return null;
  };
  


// Recursive function to add an action to a specific branch
// export const addActionToBranch = (actions, stack, newAction) => {
//     if (stack.length === 0) return actions;
//     const [currentLevel, ...restOfStack] = stack;
//     return actions.map(action => {
//         if (action.id === currentLevel.choiceActionId) {
//             if (restOfStack.length === 0) {
//                 const activeBranch = action.branches[currentLevel.activeOptionId] || [];
//                 // Prevent duplicate endConversation consecutively
//                 const lastAction = activeBranch[activeBranch.length - 1];
//                 if (newAction.type === 'endConversation' && lastAction?.type === 'endConversation') {
//                     return action;
//                 }
//                 return { ...action, branches: { ...action.branches, [currentLevel.activeOptionId]: [...activeBranch, newAction] } };
//             } else {
//                 const newBranches = { ...action.branches };
//                 for (const branchKey in newBranches) {
//                     newBranches[branchKey] = addActionToBranch(newBranches[branchKey], restOfStack, newAction);
//                 }
//                 return { ...action, branches: newBranches };
//             }
//         }
//         return action;
//     });
// };
// export const addActionToBranch = (actions, path, newAction) => {
//     if (!path || path.length === 0) {
//         // אין path -> מוסיפים לרמה העליונה
//         return [...actions, newAction];
//       }

//      // רקורסיה לפי path
//   const [currentId, ...restPath] = path;

//   return actions.map(action => {
//     if (action.id === currentId) {
//       // אם יש עוד path להמשיך אליו
//       if (restPath.length > 0) {
//         const nextActions = action.branches || {};

//         // עבור כל key ב־branches, אם הוא נמצא ב־path, עדכון child
//         for (const [branchId, branchActions] of Object.entries(nextActions)) {
//           if (branchId === restPath[0]) {
//             nextActions[branchId] = addActionToBranch(branchActions, restPath, newAction);
//           }
//         }

//         return { ...action, branches: nextActions };
//       } else {
//         // זה המקום שבו מוסיפים את ה־action
//         const updatedBranches = { ...action.branches };

//         // יוצרים key לכל option אם לא קיים
//         if (newAction.content?.options) {
//           newAction.content.options.forEach(opt => {
//             if (!updatedBranches[opt.id]) updatedBranches[opt.id] = [];
//           });
//         }

//         return { ...action, branches: updatedBranches };
//       }
//     }
//     return action;
//   });
// };
// export const addActionToBranch = (actions, path, newAction) => {
//     if (!path || path.length === 0) {
//       // אין path -> מוסיפים לרמה העליונה
//       return [...actions, newAction];
//     }
  
//     const [currentId, ...restPath] = path;
  
//     return actions.map(action => {
//       if (action.id === currentId) {
//         // אם יש עוד path להמשיך אליו
//         if (restPath.length > 0) {
//           const nextActions = action.branches || {};
  
//           for (const [branchId, branchActions] of Object.entries(nextActions)) {
//             if (branchId === restPath[0]) {
//               // הוספת parentId ל־newAction
//               const actionWithParent = { ...newAction, parentId: currentId };
//               nextActions[branchId] = addActionToBranch(branchActions, restPath, actionWithParent);
//             }
//           }
  
//           return { ...action, branches: nextActions };
//         } else {
//           // מוסיפים את ה־action לכל branch הקיים לפי options
//           const updatedBranches = { ...action.branches };
  
//           if (newAction.content?.options) {
//             newAction.content.options.forEach(opt => {
//               if (!updatedBranches[opt.id]) updatedBranches[opt.id] = [];
//               // מוסיפים את ה־newAction ל־branch
//               updatedBranches[opt.id] = [...updatedBranches[opt.id], { ...newAction, parentId: currentId }];
//             });
//           }
//            // ⚡ כאן מעדכנים parentId
//         newAction.parentId = action.id;
  
//           return { ...action, branches: updatedBranches };
//         }
//       }
  
//       return action;
//     });
//   };
export function addActionToBranch(actions, path, newAction) {
    const [parentActionId, branchId] = path;
  
    return actions.map(action => {
      // אם זה האקשן שהילדים שלו צריכים לקבל את ה־newAction
      if (action.id === parentActionId) {
        const isMap = action.branches instanceof Map;
        const existingBranches = isMap ? new Map(action.branches) : { ...(action.branches || {}) };
        const currentBranchActions = isMap
          ? existingBranches.get(branchId) || []
          : existingBranches[branchId] || [];

        // parentId should reference the branch context (option id) rather than the root action
        const updatedBranch = [...currentBranchActions, { ...newAction, parentId: branchId ?? parentActionId }];

        if (isMap) {
          existingBranches.set(branchId, updatedBranch);
        } else {
          existingBranches[branchId] = updatedBranch;
        }

        return {
          ...action,
          branches: existingBranches
        };
      }
  
      // אחרת ממשיכים ברקורסיה לכל הענפים
      const branchesObj = action.branches instanceof Map ? Object.fromEntries(action.branches) : (action.branches || {});
      const updatedEntries = Object.entries(branchesObj).map(([bId, childActions]) => [
        bId,
        addActionToBranch(childActions, path, newAction)
      ]);

      return {
        ...action,
        branches: action.branches instanceof Map ? new Map(updatedEntries) : Object.fromEntries(updatedEntries)
      };
    });
  }
  


// Check if all branches of a choice action are complete
export const areAllBranchesComplete = (choiceAction, allActions) => {
    // A choice action can't be complete if it doesn't exist or have options
    if (!choiceAction?.content?.options) return false;

    // Check if EVERY SINGLE ONE of the options leads to a complete branch
    return choiceAction.content.options.every(option => {
        const branch = choiceAction.branches?.[option.id] || [];

        // An empty branch is never complete
        if (branch.length === 0) return false;

        const lastActionInBranch = branch[branch.length - 1];

        // If the last action in this branch is another choice action...
        if (lastActionInBranch.type === 'choice') {
            // ...then this branch is only "complete" if that nested choice is also fully complete.
            // We find the full definition of that nested choice in the main tree...
            const nestedChoice = findChoiceActionById(allActions, lastActionInBranch.id);
            // ...and we call ourselves recursively to check it.
            return areAllBranchesComplete(nestedChoice, allActions);
        }

        // Otherwise, for this branch to be complete, its last action MUST be 'endConversation'.
        return lastActionInBranch.type === 'endConversation';
    });
};

// Check if the entire flow is complete (all choices have all their branches completed)
export const isEntireFlowComplete = (actions) => {
    if (!actions || actions.length === 0) return false;

    // Check if the root choice (first action) has all its branches complete
    const rootChoice = actions[0];
    if (!rootChoice || !rootChoice.type || rootChoice.type !== 'choice') return false;

    // Use the existing function to check all branches of root choice
    return areAllBranchesComplete(rootChoice, actions);
};

// Deterministic function to compute the next context after ending a conversation
export const computeNextContextAfterEnd = (actions, stack) => {
    // First, check if the entire flow is complete
    if (isEntireFlowComplete(actions)) {
        return { stack: [], flowComplete: true };
    }

    let newStack = [...stack];
    while (newStack.length > 0) {
        const currentContext = newStack[newStack.length - 1];
        const currentChoice = findChoiceActionById(actions, currentContext.choiceActionId);
        if (!currentChoice) break;

        const options = currentChoice.content?.options || [];
        const currentIndex = options.findIndex(opt => opt.id === currentContext.activeOptionId);
        const nextIndex = currentIndex + 1;

        // If there is a next sibling option at this level → move to it
        if (nextIndex < options.length) {
            const nextId = options[nextIndex].id;
            const updatedContext = { ...currentContext, activeOptionId: nextId };
            const resultStack = [...newStack.slice(0, -1), updatedContext];
            return { stack: resultStack, flowComplete: false };
        }

        // Find first unfinished branch and move to it
        const unfinishedIndex = options.findIndex(opt => {
            const branch = currentChoice.branches?.[opt.id] || [];
            const last = branch[branch.length - 1];
            return !last || last.type !== 'endConversation';
        });

        if (unfinishedIndex !== -1) {
            const unfinishedOptionId = options[unfinishedIndex].id;
            const updatedContext = { ...currentContext, activeOptionId: unfinishedOptionId };
            const resultStack = [...newStack.slice(0, -1), updatedContext];
            return { stack: resultStack, flowComplete: false };
        }

        // No more siblings at this level and current choice is complete
        // Go up one level
        newStack = newStack.slice(0, -1);
    }

    // If we reached here, check again if the entire flow is complete
    return { stack: [], flowComplete: isEntireFlowComplete(actions) };
};

// Helper function to print the entire flow tree structure
export const printFlowTree = (actions, level = 0, parentPath = 'ROOT') => {
    if (!actions || actions.length === 0) {
        console.log(`${'  '.repeat(level)}📁 [${parentPath}] (ריק)`);
        return;
    }

    actions.forEach((action, index) => {
        const indent = '  '.repeat(level);
        const actionPath = `${parentPath}/${index}`;

        if (action.type === 'choice') {
            console.log(`${indent}🔀 [${actionPath}] CHOICE: "${action.content.question}"`);
            action.content.options.forEach((option, optIndex) => {
                console.log(`${indent}  ├─ ${optIndex + 1}. "${option.label}" (${option.id})`);
                const branchActions = action.branches[option.id] || [];
                if (branchActions.length > 0) {
                    printFlowTree(branchActions, level + 2, `${actionPath}/option-${optIndex + 1}`);
                } else {
                    console.log(`${indent}    📁 (ריק)`);
                }
            });
        } else if (action.type === 'message') {
            console.log(`${indent}💬 [${actionPath}] MESSAGE: "${action.content.content}"`);
        } else if (action.type === 'endConversation') {
            console.log(`${indent}🔚 [${actionPath}] END: "${action.content.endMessage}"`);
        } else {
            console.log(`${indent}❓ [${actionPath}] ${action.type}: ${JSON.stringify(action.content)}`);
        }
    });
};

// Helper function to describe current position in the flow
export const getCurrentPositionDescription = (contextStack, conversationFlow) => {
    if (contextStack.length === 0) return 'ROOT (לא במצב בניית ענפים)';

    let description = '';
    contextStack.forEach((context, index) => {
        const choice = findChoiceActionById(conversationFlow?.actions || [], context.choiceActionId);
        const option = choice?.content?.options?.find(opt => opt.id === context.activeOptionId);
        const optionLabel = option ? option.label : `תשובה ${index + 1}`;
        description += `${optionLabel} → `;
    });

    return description.slice(0, -3); // Remove trailing " → "
};
