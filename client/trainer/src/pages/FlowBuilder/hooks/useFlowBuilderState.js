
import { useState, useEffect, useMemo } from 'react';
import { v4 as uuid } from 'uuid';
import { useTranslation } from 'react-i18next';
import { useFlowActions } from '../../../actions/useFlowActions';
import { findChoiceActionById, addActionToBranch, areAllBranchesComplete, computeNextContextAfterEnd, getCurrentPositionDescription, isEntireFlowComplete } from '../utils/flowUtils';
import { getActionTypeLabel } from '../../../i18n/actionTypeLabel';

// --- INITIAL STATE DEFINITIONS (לא שונה) ---
const initialChoiceState = {
    question: '',
    options: [{ id: uuid(), label: '' }, { id: uuid(), label: '' }]
};
const initialMessageState = { content: '' };
const initialEndConversationState = { endMessage: '', isEndAction: true };
const initialOpenQuestionState = { question: '' };
const initialChatGPTState = { question: '', response: '', hasResponse: false };
const initialUploadImageState = { selectedFile: null, caption: '', hasImage: false, imageUrl: null };
const initialUploadFileState = { selectedFile: null, description: '', hasFile: false, fileUrl: null };
const initialLinkState = { text: '', url: '' };
const initialLinkToExistingConversationState = { conversationId: '', title: '', description: '' };

const initialStateMap = {
    choice: initialChoiceState,
    message: initialMessageState,
    endConversation: initialEndConversationState,
    openQuestion: initialOpenQuestionState,
    chatGPT: initialChatGPTState,
    uploadImage: initialUploadImageState,
    uploadFile: initialUploadFileState,
    link: initialLinkState,
    linkToExistingConversation: initialLinkToExistingConversationState
};

// --- Helpers: Normalizer וכו' ---
// function normalizeChoiceBranches(choiceAction) {
//     // Ensure branches object exists and contains an array for each option id
//     const options = choiceAction?.content?.options || [];
//     const optionIds = options.map(o => o.id);
//     const branches = { ...(choiceAction.branches || {}) };

//     optionIds.forEach(id => {
//         if (!Array.isArray(branches[id])) {
//             branches[id] = [];
//             // log for debugging
//             console.warn("🟡 normalizeChoiceBranches: created missing branch", id, "for choice", choiceAction.id);
//         }
//     });

//     return { ...choiceAction, branches };
// }

// function normalizeFlowActions(actions = []) {
//     return actions.map(action => {
//         if (action?.type === 'choice') {
//             return normalizeChoiceBranches(action);
//         }
//         return action;
//     });
// }
// function normalizeFlowActions(actions = []) {
//     return actions.map(action => {
//         // אם זו פעולה מסוג choice
//         if (action?.type === 'choice') {
//             const normalizedBranches = {};
//             // עבור כל branch של option
//             for (const [optionId, branchActions] of Object.entries(action.branches || {})) {
//                 // רקורסיה: נרמל גם את הפעולות בתוך כל branch
//                 normalizedBranches[optionId] = normalizeFlowActions(branchActions);
//             }
//             return {
//                 ...action,
//                 branches: normalizedBranches
//             };
//         }
//         // כל פעולה אחרת נשארת כמו שהיא
//         return action;
//     });
// }
function normalizeActionsRecursive(actions) {
    return actions.map(action => ({
        ...action,
        branches: action.branches
            ? Object.fromEntries(
                Object.entries(action.branches).map(([optId, branchActions]) => [
                    optId,
                    normalizeActionsRecursive(branchActions)
                ])
            )
            : {}
    }));
}

// הוסף בתחילת הקובץ או במקום מתאים
// const normalizeBranches = (actions) => {
//     return actions.map(action => {
//       const normalized = { ...action };
//       if (action.branches) {
//         normalized.branches = {};
//         Object.keys(action.branches).forEach(optionId => {
//           normalized.branches[optionId] = normalizeBranches(action.branches[optionId]);
//         });
//       }
//       return normalized;
//     });
//   };

function buildInitialContextForFlow(flow) {
    if (!flow || !Array.isArray(flow.actions)) return [];

     // מחפשת את ה-choice הראשון בכל עומק
     const firstChoice = findFirstChoiceRecursive(flow.actions);
    if (!firstChoice) return [];

    const firstOptionId = firstChoice.content?.options?.[0]?.id;
    if (!firstOptionId) return [];

    return [{ choiceActionId: firstChoice.id, activeOptionId: firstOptionId }];
}

function findFirstChoiceRecursive(actions) {
    for (const action of actions) {
        if (action.type === "choice") return action;

        // אם יש ענפים → לעבור פנימה
        if (action.branches) {
            for (const branchId in action.branches) {
                const found = findFirstChoiceRecursive(action.branches[branchId]);
                if (found) return found;
            }
        }
    }

    return null;
}


  // פונקציה רקורסיבית להוספת Action לכל רמת branch
function insertActionAtBranch(branchMap, path, newAction) {
    if (path.length === 0) return;
  
    const [currentOptionId, ...restPath] = path;
  
    if (!branchMap[currentOptionId]) branchMap[currentOptionId] = [];
  
    if (restPath.length === 0) {
      // הוספה ברמה הנוכחית
      branchMap[currentOptionId].push(newAction);
    } else {
      // המשך רקורסיבי לרמה הבאה
      const lastAction = branchMap[currentOptionId][branchMap[currentOptionId].length - 1];
  
      if (!lastAction.branches) lastAction.branches = {};
      insertActionAtBranch(lastAction.branches, restPath, newAction);
    }
  }
// --- Hook ---
export const useFlowBuilderState = () => {
    const { t } = useTranslation();
    const { saveFlowAction, isPending, error, success, clearMessages } = useFlowActions();

    // -- STATE MANAGEMENT --
    const [isFlowCreated, setIsFlowCreated] = useState(false);
    const [conversationFlow, setConversationFlow] = useState(null);
    const [contextStack, setContextStack] = useState([]);
    const [choiceFormData, setChoiceFormData] = useState(initialChoiceState);
    const [selectedActionOption, setSelectedActionOption] = useState(null);
    const [isFlowComplete, setIsFlowComplete] = useState(false);
    const [showSideBar, setShowSideBar] = useState(false); // For mobile sidebar 


    useEffect(() => {
        if (success) {
            console.log("🟢 Flow success changed:", success);
            const timer = setTimeout(() => clearMessages(), 3000);
            return () => clearTimeout(timer);
        }
    }, [success, clearMessages]);

    useEffect(() => {
        if (!isFlowCreated) {
            setChoiceFormData(initialChoiceState);
            setSelectedActionOption(null);
            setContextStack([]);
        }
    }, [isFlowCreated]);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && showSideBar) {
                setShowSideBar(false);
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [showSideBar]);

    const actionOptions = [
        { label: getActionTypeLabel(t, 'choice'), value: 'choice' },
        { label: getActionTypeLabel(t, 'openQuestion'), value: 'openQuestion' },
        { label: getActionTypeLabel(t, 'message'), value: 'message' },
        { label: getActionTypeLabel(t, 'chatGPT'), value: 'chatGPT' },
        { label: getActionTypeLabel(t, 'uploadImage'), value: 'uploadImage' },
        { label: getActionTypeLabel(t, 'uploadFile'), value: 'uploadFile' },
        { label: getActionTypeLabel(t, 'link'), value: 'link' },
        { label: getActionTypeLabel(t, 'linkToExistingConversation'), value: 'linkToExistingConversation' },
        { label: getActionTypeLabel(t, 'endConversation'), value: 'endConversation' },
    ];

    // -- HANDLER FUNCTIONS --

    // Handler for creating a new flow
    // const handleFlowCreated = async (formData) => {
    //     console.log("⚡ Creating flow with formData:", formData);
    //     setChoiceFormData(initialChoiceState);
    //     setSelectedActionOption(null);
    //     setContextStack([]);
    //     setIsFlowComplete(false);

    //     const newConversationFlow = {
    //         name: formData.conversationName || t('newFlow'),
    //         description: `${formData.mainTopic || t('mentalHealth')}${formData.subTopic ? `, ${formData.subTopic}` : ''}`,
    //         audience: `${formData.gender || t('generalAudience')}, ${formData.ageRange || t('allAges')}`,
    //         topic: formData.mainTopic || t('mentalHealth'),
    //         subTopic: formData.subTopic || t('recovery'),
    //         lastUpdated: new Date().toISOString(),
    //         metadata: {
    //             specialty: formData.mainTopic || t('mentalHealth'),
    //             subSpecialty: formData.subTopic || t('recovery'),
    //             audience: {
    //                 gender: formData.gender || t('generalAudience'),
    //                 ageRange: formData.ageRange || t('allAges')
    //             },
    //             createdAt: new Date().toISOString()
    //         },
    //         actions: []
    //     };

    //     try {
    //         const result = await saveFlowAction(newConversationFlow);
    //         console.log("🟢 Flow created result:", result);
    //         const persisted = result?.data || null;
    //         const flowToSet = persisted ? persisted : newConversationFlow;
    //         // Normalize actions before setting
    //         const normalized = { ...flowToSet, actions: normalizeActionsRecursive(flowToSet.actions || []) };
    //         setConversationFlow(() => structuredClone(normalized));
    //         setIsFlowCreated(true);
    //         // set initial context stack
    //         setContextStack(buildInitialContextForFlow(normalized));
    //     } catch (err) {
    //         console.error('🔴Failed to create flow on server:', err);
    //         // fallback local-only
    //         setConversationFlow(() => structuredClone(newConversationFlow));
    //         setIsFlowCreated(true);
    //         setContextStack(buildInitialContextForFlow(newConversationFlow));
    //     }
    // };

    // Handler for creating a new flow
const handleFlowCreated = async (formData) => {
    console.log("⚡ Creating flow with formData:", formData);

    // reset UI state
    setChoiceFormData(initialChoiceState);
    setSelectedActionOption(null);
    setContextStack([]);
    setIsFlowComplete(false);

    // flow base
    const newConversationFlow = {
        name: formData.conversationName || t('newFlow'),
        description: `${formData.mainTopic || t('mentalHealth')}${formData.subTopic ? `, ${formData.subTopic}` : ''}`,
        audience: `${formData.gender || t('generalAudience')}, ${formData.ageRange || t('allAges')}`,
        topic: formData.mainTopic || t('mentalHealth'),
        subTopic: formData.subTopic || t('recovery'),
        lastUpdated: new Date().toISOString(),
        metadata: {
            specialty: formData.mainTopic || t('mentalHealth'),
            subSpecialty: formData.subTopic || t('recovery'),
            audience: {
                gender: formData.gender || t('generalAudience'),
                ageRange: formData.ageRange || t('allAges')
            },
            createdAt: new Date().toISOString()
        },
        actions: []   // MUST stay empty on creation
    };

    try {
        const result = await saveFlowAction(newConversationFlow);
        console.log("🟢 Flow created result:", result);

        const persisted = result?.data || newConversationFlow;

        // Normalize recursive actions
        const normalized = {
            ...persisted,
            actions: normalizeActionsRecursive(persisted.actions || [])
        };

        setConversationFlow(() => structuredClone(normalized));
        setIsFlowCreated(true);
        setContextStack(buildInitialContextForFlow(normalized));

    } catch (err) {
        console.error('🔴 Failed to create flow on server:', err);
        setConversationFlow(() => structuredClone(newConversationFlow));
        setIsFlowCreated(true);
        setContextStack(buildInitialContextForFlow(newConversationFlow));
    }
};

    // Handler for choice form changes
    // const handleChoiceFormChange = (action) => {
    //     console.log("📝 Choice form change action:", action);
    //     const { type, payload } = action;
    //     switch (type) {
    //         case 'UPDATE_QUESTION':
    //             setChoiceFormData(prev => ({ ...prev, question: payload }));
    //             break;
    //         case 'UPDATE_OPTION':
    //             setChoiceFormData(prev => ({ ...prev, options: prev.options.map((opt, i) => i === payload.index ? { ...opt, label: payload.value } : opt)}));
    //             break;
    //         case 'ADD_OPTION':
    //             setChoiceFormData(prev => ({ ...prev, options: [...prev.options, { id: uuid(), label: '' }]}));
    //             break;
    //         default:
    //             break;
    //     }
    // };

    // Handler for choice form changes
const handleChoiceFormChange = (action) => {
    console.log("📝 Choice form change action:", action);

    const { type, payload } = action;

    switch (type) {
        case 'UPDATE_QUESTION':
            setChoiceFormData(prev => ({
                ...prev,
                question: payload
            }));
            break;

        case 'UPDATE_OPTION':
            setChoiceFormData(prev => ({
                ...prev,
                options: prev.options.map((opt, i) =>
                    i === payload.index ? { ...opt, label: payload.value } : opt
                )
            }));
            break;

        case 'ADD_OPTION':
            setChoiceFormData(prev => ({
                ...prev,
                options: [
                    ...prev.options,
                    { id: uuid(), label: '' }
                ]
            }));
            break;

        default:
            break;
    }
};




// // HandleAddNewAction
// const handleAddNewAction = (flow, activeContext, selectedActionOption, actionData, path = []) => {
//   // בניית Action חדש
//   const newAction = {
//     id: uuid(),
//     type: selectedActionOption.value,
//     content: actionData,
//     branches: {} // תמיד מוכן לקבל branches
//   };

//   console.log("🆕 New action prepared:", newAction);

//   // clone ל־flow כדי לשמור על immutability
//   const updatedFlow = structuredClone(flow);

//   if (path.length === 0) {
//     // הוספה ברמה הראשית
//     updatedFlow.actions.push(newAction);
//   } else {
//     // הוספה ברמה של branch מסוים
//     const choiceAction = findChoiceActionById(updatedFlow.actions, path[0]);
//     if (!choiceAction.branches) choiceAction.branches = {};
//     insertActionAtBranch(choiceAction.branches, path.slice(1), newAction);
//   }

//   console.log("✅ Updated Flow:", updatedFlow);
//   return updatedFlow;
// }

   // HandleAddNewAction – Fixed
const handleAddNewAction = (flow, activeContext, selectedActionOption, choiceFormData, path = []) => {

    const newAction = {
        id: uuid(),
        type: selectedActionOption.value,
        content: choiceFormData,
        branches: {}   // unified structure
    };

    console.log("🆕 New action prepared:", newAction);

    // full clone of flow
    const updatedFlow = structuredClone(flow);

    // ROOT insertion
    if (path.length === 0) {
        updatedFlow.actions.push(newAction);
        console.log("📌 Added action at ROOT");
        return updatedFlow;
    }

    // BRANCH insertion
    const choiceId = path[0];         // ID של ה־choice שאנו מוסיפים אליו
    const branchOptionId = path[1];   // ID של האופציה בתוך ה־choice

    const choiceAction = findChoiceActionById(updatedFlow.actions, choiceId);

    if (!choiceAction) {
        console.error("❌ Could not find choice action for path:", path);
        return updatedFlow;
    }

    // ensure branches structure exists
    if (!choiceAction.branches) {
        choiceAction.branches = {};
    }

    if (!choiceAction.branches[branchOptionId]) {
        choiceAction.branches[branchOptionId] = [];
    }

    choiceAction.branches[branchOptionId].push(newAction);

    console.log("🌿 Added action to branch:", branchOptionId);
    console.log("✅ Updated Flow:", updatedFlow);

    // const saved= await saveFlowAction(updatedFlow);
    // console.log("🟢 New action added result:", saved);
    return updatedFlow;


};


    // Handler for saving a choice
    // const handleSaveChoice = async () => {
    //     const newChoiceAction = {
    //         id: uuid(),
    //         type: 'choice',
    //         content: choiceFormData,
    //         branches: choiceFormData.options.reduce((acc, option) => {
    //             acc[option.id] = [];
    //             return acc;
    //         }, {})
    //     };

    //     // Build updated flow in an immutable way
    //     const updatedFlow = conversationFlow
    //         ? { ...conversationFlow, actions: [newChoiceAction, ...(conversationFlow.actions || [])] }
    //         : { ...structuredClone({ actions: [newChoiceAction] }) };


    //     // Set with structuredClone to ensure new reference
    //     setConversationFlow(() => structuredClone(updatedFlow));

    //     try {
    //         const saved = await saveFlowAction(updatedFlow);
    //         console.log("🟢 Choice saved result:", saved);
    //     } catch (error) {
    //         console.error('Failed to auto-save flow:', error);
    //     }

    //     const firstOptionId = newChoiceAction.content.options[0]?.id;
    //     if (firstOptionId) {
    //         setContextStack([{ choiceActionId: newChoiceAction.id, activeOptionId: firstOptionId }]);
    //     }
    // };

    const handleSaveChoice = async () => {
        const newChoiceAction = {
            id: uuid(),
            type: 'choice',
            content: choiceFormData,
            branches: choiceFormData.options.reduce((acc, option) => {
                acc[option.id] = [];
                return acc;
            }, {})
        };
    
        // Build updated flow immutably
        const updatedFlow = conversationFlow
            ? { ...conversationFlow, actions: [newChoiceAction, ...(conversationFlow.actions || [])] }
            : { ...structuredClone({ actions: [newChoiceAction] }) };
    
        // Normalize before saving to server
        const normalizedFlow = { ...updatedFlow, actions: normalizeActionsRecursive(updatedFlow.actions) };
    
        // Update local state
        setConversationFlow(() => structuredClone(normalizedFlow));
    
        try {
            const saved = await saveFlowAction(normalizedFlow);
            console.log("🟢 Choice saved result:", saved?.data);
            if (saved?.data) {
                setConversationFlow({ ...saved.data, actions: normalizeActionsRecursive(saved.data.actions) });
            }
        } catch (error) {
            console.error('🔴 Failed to auto-save flow:', error);
        }
    
        // Update context stack
        const firstOptionId = newChoiceAction.content.options[0]?.id;
        if (firstOptionId) {
            setContextStack([{ choiceActionId: newChoiceAction.id, activeOptionId: firstOptionId }]);
        }
    };
    

    // Handler for selecting an action option
    const handleSelectActionOption = (option) => setSelectedActionOption(option);

    // Handler for sibling branch navigation
    const handleSelectSiblingBranch = (selectedOptionId) => {
        if (contextStack.length === 0) return;
        if (typeof selectedOptionId === 'undefined') return;

        setContextStack(prevStack => {
            const newStack = prevStack.map((s, i) => ({ ...s })); // shallow clone objects
            if (newStack.length > 0) {
                newStack[newStack.length - 1] = {
                    ...newStack[newStack.length - 1],
                    activeOptionId: selectedOptionId
                };
            }
            return newStack;
        });
    };

    // Handler for sidebar navigation
    const handleSidebarNavigate = (pathToNavigate) => {
        // pathToNavigate is expected to be an array of { choiceActionId, activeOptionId }
        if (!Array.isArray(pathToNavigate)) return;
        setContextStack(pathToNavigate.map(p => ({ ...p })));
    };


    // Handler for adding a new action (robust, without overwriting branches)
// const handleAddNewAction = async (actionData) => {
//     debugger;
//     console.log("🚨 ENTERED handleAddNewAction !!!!");
//     console.log("⚡ Adding new action:", actionData, "Selected option:", selectedActionOption);
//     console.log("📚 Current context stack:", contextStack);

//     if (!selectedActionOption) {
//         console.warn("⚠️ No selected action option, aborting add.");
//         return;
//     }

//     if (contextStack.length === 0) {
//         console.warn("⚠️ Context stack empty, aborting add.");
//         return;
//     }

//     const activeContext = contextStack[contextStack.length - 1];
    
//     console.log("📝 Active context for new action:", activeContext);
//     debugger;
//     console.log("🧩 contextStack:", contextStack);
    

//     const currentChoice = findChoiceActionById(conversationFlow?.actions || [], activeContext.choiceActionId);
//     if (!currentChoice) {
       
//         console.error("❌ currentChoice not found for id:", activeContext.choiceActionId);
//         return;
//     }

//     // 🔹 Don't normalize here, just clone branches to avoid mutation
//     const branchesClone = { ...currentChoice.branches };

//     // If activeOptionId not in branches, fallback to first option
//     if (!branchesClone[activeContext.activeOptionId]) {
//         const fallbackOptionId = currentChoice.content?.options?.[0]?.id;
//         console.warn("⚠️ activeOptionId not found in branches. Falling back to:", fallbackOptionId);
//         if (!fallbackOptionId) {
//             console.error("❌ No fallback option available — aborting add.");
//             return;
//         }
//         setContextStack(prev => {
//             const copy = prev.map(p => ({ ...p }));
//             copy[copy.length - 1] = { ...copy[copy.length - 1], activeOptionId: fallbackOptionId };
//             return copy;
//         });
//         activeContext.activeOptionId = fallbackOptionId;
//     }

//     const currentBranch = branchesClone[activeContext.activeOptionId] || [];
//     console.log("🌿 Current branch for add (length):", currentBranch.length);

//     // Prevent duplicate endConversation
//     if (selectedActionOption.value === "endConversation") {
//         const lastAction = currentBranch[currentBranch.length - 1];
//         if (lastAction && lastAction.type === "endConversation") {
//             console.log("⛔ EndConversation already exists, computing next context...");
//             const { stack: nextStack, flowComplete } = computeNextContextAfterEnd(conversationFlow.actions, contextStack);
//             if (flowComplete) {
//                 setIsFlowComplete(true);
//                 setContextStack([]);
//             } else {
//                 setContextStack(nextStack);
//             }
//             setSelectedActionOption(null);
//             return;
//         }
//     }

//     // Build new action
//     const newAction = {
//         id: uuid(),
//         type: selectedActionOption.value,
//         content: actionData,
//         ...(selectedActionOption.value === "choice" && {
//             branches: (actionData.options || []).reduce((acc, opt) => {
//                 acc[opt.id] = [];
//                 return acc;
//             }, {})
//         })
//     };
//     console.log("🆕 New action prepared:", newAction);

//     // Insert action into branch safely
// const updatedFlow = structuredClone(conversationFlow);
// const choiceToUpdate = findChoiceActionById(updatedFlow.actions, activeContext.choiceActionId);

// debugger;

// console.log("🔍 DEBUG: all actions:", conversationFlow?.actions);
// console.log("🔍 DEBUG: looking for choiceActionId:", activeContext.choiceActionId);
// console.log("🔍 DEBUG: found currentChoice:", currentChoice);

// if (!choiceToUpdate.branches) choiceToUpdate.branches = {};

// // ודא שהענף קיים לפני הכנסת ה-action
// if (!choiceToUpdate.branches[activeContext.activeOptionId]) {
//     // אם אין branch קיים – צור ריק
//     choiceToUpdate.branches[activeContext.activeOptionId] = [];
//     console.warn(`⚠️ Created missing branch for activeOptionId: ${activeContext.activeOptionId}`);
// }

// // עכשיו בטוח להכניס את ה-action
// choiceToUpdate.branches[activeContext.activeOptionId].push(newAction);
// console.log("🌿 Action added to branch:", choiceToUpdate.branches[activeContext.activeOptionId]);

// // נרמל את כל ה-actions אחרי ההוספה
// const normalizedFlow = { ...updatedFlow, actions: normalizeFlowActions(updatedFlow.actions) };
// setConversationFlow(normalizedFlow);

//     console.log("💾 Updated flow set in state (branches preserved).");

//     // Save to server
//     try {
//         debugger;
//         console.log("📤 Saving flow to server..."+ JSON.stringify(normalizedFlow, null, 2));
//         const saved = await saveFlowAction(normalizedFlow);
//         console.log("🟢 Flow auto-saved successfully:", saved?.data);
//         const persisted = saved?.data;
//         if (persisted) {
//             const normalizedPersisted = { ...persisted, actions: normalizeFlowActions(persisted.actions || []) };
//             setConversationFlow(normalizedPersisted);
//         }
//     } catch (err) {
//         console.error("🔴 Failed to auto-save flow:", err);
//     }

//     // Update context stack after adding action
//     if (newAction.type === "choice") {
//         const firstOptionId = newAction.content.options?.[0]?.id;
//         if (firstOptionId) {
//             setContextStack(prev => [...prev, { choiceActionId: newAction.id, activeOptionId: firstOptionId }]);
//         }
//     } else if (newAction.type === "endConversation") {
//         const { stack: nextStack, flowComplete } = computeNextContextAfterEnd(updatedFlow.actions, contextStack);
//         if (flowComplete) {
//             setIsFlowComplete(true);
//             setContextStack([]);
//         } else {
//             setContextStack(nextStack);
//         }
//     }

//     setSelectedActionOption(null);
//     console.log("✅ Action addition complete");
// };




    // Navigation handlers
    const navigateUp = () => {
        if (contextStack.length > 1) {
            setContextStack(prevStack => prevStack.slice(0, -1));
        }
    };

    const navigateToNextJunction = () => {
        // Implementation for next navigation (left as is)
    };

    // Handler for saving the entire flow
    // const handleSaveFlow = async () => {
    //     if (!conversationFlow) return;
    //     const normalized = { ...conversationFlow, actions: normalizeFlowActions(conversationFlow.actions || []) };
    //     setConversationFlow(() => structuredClone(normalized));
    //     try {
    //         await saveFlowAction(normalized);
    //         console.log("💾 Flow saved (full).");
    //     } catch (err) {
    //         console.error("🔴 Failed to save full flow:", err);
    //     }
    // };

    // Handle saving the entire flow
const handleSaveFlow = async () => {
    if (!conversationFlow) return;
    // 🔹 don't normalize here
    setConversationFlow(() => structuredClone(conversationFlow));
    try {
        await saveFlowAction(conversationFlow);
        console.log("💾 Flow saved (full).");
    } catch (err) {
        console.error("🔴 Failed to save full flow:", err);
    }
};

    // Handler for mobile sidebar toggle
    const handleMobileSideBar = () => setShowSideBar(!showSideBar);

    // Handler for loading an existing flow
    const handleLoadExistingFlow = (existingFlow) => {
        if (!existingFlow) return;

        // Normalize actions immediately, then set
        const normalized = { ...existingFlow, actions: normalizeActionsRecursive(existingFlow.actions || []) };
        setConversationFlow(() => structuredClone(normalized));
        setChoiceFormData(initialChoiceState);
        setSelectedActionOption(null);
        setShowSideBar(false);
        setIsFlowCreated(true);
        setIsFlowComplete(Boolean(normalized.actions && isEntireFlowComplete(normalized.actions)));

        // Reset/sync context stack to a safe initial value
        const initialContext = buildInitialContextForFlow(normalized);
        setContextStack(initialContext);
        console.log("♻️ Existing flow loaded and normalized. Initial context set:", initialContext);
    };

    // Handler for creating a new flow (reset UI)
    const handleCreateNewFlow = () => {
        setIsFlowCreated(false);
        setConversationFlow(null);
        setContextStack([]);
        setChoiceFormData(initialChoiceState);
        setSelectedActionOption(null);
        setIsFlowComplete(false);
        setShowSideBar(false);
    };

    // -- DERIVED STATE & SELECTORS --
    const derivedState = useMemo(() => {
        console.log("🔄 Computing derived state, conversationFlow:", conversationFlow, "contextStack:", contextStack);
        const hasRootChoice = conversationFlow?.actions?.length > 0 && conversationFlow.actions[0].type === 'choice';
        const isCreatingMode = !hasRootChoice;
        const isEditingBranch = contextStack.length > 0;

        let junctionToDisplay = null;
        let branchToDisplay = [];
        let activeOptionIdInJunction = null;

        if (isEditingBranch) {
            const activeContext = contextStack[contextStack.length - 1];
            const foundJunction = findChoiceActionById(conversationFlow.actions || [], activeContext.choiceActionId);
            if (foundJunction) {
                junctionToDisplay = foundJunction;
                const branchesMap = foundJunction.branches && typeof foundJunction.branches === 'object' ? foundJunction.branches : {};
                branchToDisplay = Array.isArray(branchesMap[activeContext.activeOptionId]) ? branchesMap[activeContext.activeOptionId] : [];
                activeOptionIdInJunction = activeContext.activeOptionId;
            }
        } else if (hasRootChoice) {
            junctionToDisplay = conversationFlow.actions[0];
            const optionsArray = junctionToDisplay?.content?.options || [];
            const firstOptionId = optionsArray[0]?.id;
            const rootBranchesMap = junctionToDisplay && junctionToDisplay.branches && typeof junctionToDisplay.branches === 'object' ? junctionToDisplay.branches : {};
            branchToDisplay = Array.isArray(rootBranchesMap[firstOptionId]) ? rootBranchesMap[firstOptionId] : [];
            activeOptionIdInJunction = firstOptionId;
        }

        const canNavigatePrev = contextStack.length > 1;
        let canNavigateNext = false;
        if (isEditingBranch) {
            const activeContext = contextStack[contextStack.length - 1];
            const parentJunction = findChoiceActionById(conversationFlow.actions || [], activeContext.choiceActionId);
            if (parentJunction) {
                const parentBranches = parentJunction && parentJunction.branches && typeof parentJunction.branches === 'object' ? parentJunction.branches : {};
                const currentBranch = Array.isArray(parentBranches[activeContext.activeOptionId]) ? parentBranches[activeContext.activeOptionId] : [];
                const hasNextJunctionInBranch = currentBranch.some(action => action.type === 'choice');
                const currentOptionIndex = parentJunction.content.options.findIndex(opt => opt.id === activeContext.activeOptionId);
                const hasNextSibling = currentOptionIndex + 1 < parentJunction.content.options.length;
                canNavigateNext = hasNextJunctionInBranch || hasNextSibling;
            }
        }

        const isCurrentBranchComplete =
            branchToDisplay.length > 0 &&
            branchToDisplay[branchToDisplay.length - 1].type === 'endConversation';

        let branchContextTitle = '';
        if (junctionToDisplay) {
            if (isEditingBranch) {
                const activeContext = contextStack[contextStack.length - 1];
                const activeOption = junctionToDisplay.content.options.find(opt => opt.id === activeContext.activeOptionId);
                if (activeOption) {
                    branchContextTitle = t('continueForAnswer', { answerText: activeOption.label });
                }
            } else {
                branchContextTitle = t('mainConversationFlow');
            }
        }

        const willCompleteFlow = conversationFlow && contextStack.length > 0 ? (() => {
            const { flowComplete } = computeNextContextAfterEnd(conversationFlow.actions, contextStack);
            return flowComplete;
        })() : false;

        console.log("📝 Derived state -> junction:", junctionToDisplay, "branchToDisplay:", branchToDisplay);
        return {
            hasRootChoice,
            isCreatingMode,
            isEditingBranch,
            junctionToDisplay,
            branchToDisplay,
            activeOptionIdInJunction,
            canNavigatePrev,
            canNavigateNext,
            isCurrentBranchComplete,
            branchContextTitle,
            willCompleteFlow
        };
    }, [conversationFlow, contextStack, t]);

    // -- RETURN CLEAN API FOR COMPONENT --
    return {
        // State
        isFlowCreated,
        conversationFlow,
        contextStack,
        choiceFormData,
        selectedActionOption,
        isFlowComplete,
        showSideBar,
        actionOptions,
        initialStateMap,

        // Derived state
        ...derivedState,

        // Handlers
        handleFlowCreated,
        handleChoiceFormChange,
        handleSaveChoice,
        handleSelectActionOption,
        handleSelectSiblingBranch,
        handleSidebarNavigate,
        handleAddNewAction,
        navigateUp,
        navigateToNextJunction,
        handleSaveFlow,
        handleMobileSideBar,
        handleCreateNewFlow,
        handleLoadExistingFlow,

        // External state
        isPending,
        error,
        success,
        clearMessages
    };
};
