import React, { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useTranslation } from 'react-i18next';

import BranchNavigator from '../../components/BranchNavigator';
import BranchEditor from '../../components/BranchEditor';

// --- INITIAL STATE DEFINITIONS ---

const initialChoiceState = {
    question: '',
    options: [{ id: uuid(), label: '' }, { id: uuid(), label: '' }]
};

const initialMessageState = {
    content: ''
};

const initialStateMap = {
    choice: initialChoiceState,
    message: initialMessageState,
};

// --- RECURSIVE HELPER FUNCTIONS ---

// Helper function to find a choice action deep inside the flow data structure.
const findChoiceActionById = (actions, actionId) => {
    for (const action of actions) {
        if (action.id === actionId) {
            return action;
        }
        if (action.type === 'choice' && action.branches) {
            for (const branchKey in action.branches) {
                const found = findChoiceActionById(action.branches[branchKey], actionId);
                if (found) return found;
            }
        }
    }
    return null;
};

// Helper function to add a new action to the correct branch.
const addActionToBranch = (actions, stack, newAction) => {
    if (stack.length === 0) return actions; // Should not happen in this logic

    const [currentLevel, ...restOfStack] = stack;
    
    return actions.map(action => {
        if (action.id === currentLevel.choiceActionId) {
            if (restOfStack.length === 0) {
                // This is the target junction, add the new action to the active branch
                const activeBranch = action.branches[currentLevel.activeOptionId] || [];
                return {
                    ...action,
                    branches: {
                        ...action.branches,
                        [currentLevel.activeOptionId]: [...activeBranch, newAction]
                    }
                };
            } else {
                // We need to go deeper
                const newBranches = { ...action.branches };
                for (const branchKey in newBranches) {
                    newBranches[branchKey] = addActionToBranch(newBranches[branchKey], restOfStack, newAction);
                }
                return { ...action, branches: newBranches };
            }
        }
        return action;
    });
};


const FlowBuilder = () => {
    const { t } = useTranslation();

    // -- STATE MANAGEMENT --
    const [flowData, setFlowData] = useState({ actions: [] });
    const [contextStack, setContextStack] = useState([]);
    const [choiceFormData, setChoiceFormData] = useState(initialChoiceState);
    const [selectedActionOption, setSelectedActionOption] = useState(null);

    const actionOptions = [
      { label: t('actionTypes.choice'), value: 'choice' },
      { label: t('actionTypes.openQuestion'), value: 'openQuestion' },
      { label: t('actionTypes.message'), value: 'message' },
      { label: t('actionTypes.chatGPT'), value: 'chatGPT' },
      { label: t('actionTypes.uploadImage'), value: 'uploadImage' },
      { label: t('actionTypes.uploadFile'), value: 'uploadFile' },
      { label: t('actionTypes.link'), value: 'link' },
      { label: t('actionTypes.linkToExistingConversation'), value: 'linkToExistingConversation' },
      { label: t('actionTypes.linkToNewConversation'), value: 'linkToNewConversation' },
      { label: t('actionTypes.endConversation'), value: 'endConversation' }
  ];

    // -- HANDLER FUNCTIONS --
    const handleChoiceFormChange = (action) => {
        // ... (This function remains the same)
        const { type, payload } = action;
        switch (type) {
            case 'UPDATE_QUESTION': setChoiceFormData(prev => ({ ...prev, question: payload })); break;
            case 'UPDATE_OPTION': setChoiceFormData(prev => ({ ...prev, options: prev.options.map((opt, i) => i === payload.index ? { ...opt, label: payload.value } : opt)})); break;
            case 'ADD_OPTION': setChoiceFormData(prev => ({ ...prev, options: [...prev.options, { id: uuid(), label: '' }]})); break;
            default: break;
        }
    };

    const handleSaveChoice = () => {
        const newChoiceAction = {
            id: Date.now(),
            type: 'choice',
            content: choiceFormData,
            branches: {}
        };
        setFlowData({ actions: [newChoiceAction] });
        const firstOptionId = newChoiceAction.content.options[0]?.id;
        if (firstOptionId) {
            setContextStack([{ choiceActionId: newChoiceAction.id, activeOptionId: firstOptionId }]);
        }
    };
    
    const handleSelectActionOption = (option) => {
        setSelectedActionOption(option);
    };

    // THIS IS THE FULLY IMPLEMENTED FUNCTION
    const handleAddNewAction = (actionData) => {
        if (!selectedActionOption || contextStack.length === 0) return;
        
        const newAction = {
            id: Date.now(),
            type: selectedActionOption.value,
            content: actionData,
            ...(selectedActionOption.value === 'choice' && { branches: {} }) // Add branches if it's a choice
        };

        // Update the main flowData state with the new action in the correct place
        setFlowData(prevFlowData => ({
            ...prevFlowData,
            actions: addActionToBranch(prevFlowData.actions, contextStack, newAction)
        }));
        
        // If the new action is a choice, push it onto the stack to drill down
        if (newAction.type === 'choice') {
            const firstOptionId = newAction.content.options[0]?.id;
            if (firstOptionId) {
                const newContext = { choiceActionId: newAction.id, activeOptionId: firstOptionId };
                setContextStack(prevStack => [...prevStack, newContext]);
            }
        }
        
        setSelectedActionOption(null);
    };

    // -- DERIVED STATE & SELECTORS --
    const isBranchBuildingMode = contextStack.length > 0;
    let currentJunctionData = null;
    let currentBranchActions = [];

    if (isBranchBuildingMode) {
        const activeContext = contextStack[contextStack.length - 1];
        const foundJunction = findChoiceActionById(flowData.actions, activeContext.choiceActionId);

        if (foundJunction) {
            currentJunctionData = foundJunction;
            currentBranchActions = foundJunction.branches[activeContext.activeOptionId] || [];
        }
    }

    // -- RENDER --
    return (
        <div style={{ display: 'flex' }}>
            <div>
                <BranchNavigator
                    value={isBranchBuildingMode && currentJunctionData ? currentJunctionData.content : choiceFormData}
                    onChange={handleChoiceFormChange}
                    onSave={handleSaveChoice}
                    isDisabled={isBranchBuildingMode}
                />
            </div>
            <div>
                {isBranchBuildingMode && (
                    <BranchEditor
                        actions={currentBranchActions}
                        selectedOption={selectedActionOption}
                        actionOptions={actionOptions}
                        initialStateMap={initialStateMap}
                        onAddNewAction={handleAddNewAction}
                        onSelectOption={handleSelectActionOption}
                    />
                )}
            </div>
        </div>
    );
};

export default FlowBuilder;




// import React, { useEffect, useState } from 'react';
// import { v4 as uuid } from 'uuid';
// import { useTranslation } from 'react-i18next';
// import styles from './style.module.scss';
// import Input from '../../../../commonClient/components/Input';
// import ActionRenderer from '../../components/ActionRenderer/Index';
// import SubHeader from '../../components/SubHeader';
// import NavigationSidebar from '../../components/NavigationSidebar';
// import divider from '../../../../commonClient/assets/dividerPointer.svg';
// import sideBar from '../../../../commonClient/assets/sideBar.svg';
// import circleIcon from "../../../../commonClient/assets/circle.svg"
// import { useFlowActions } from '../../actions/useFlowActions';
// import AddNewFlow from '../../components/AddNewFlow';

// const FlowBuilder = () => {
//   const { t } = useTranslation();
//   const [selectedOption, setSelectedOption] = useState(null);
//   const [currentPairIndex, setCurrentPairIndex] = useState(0);
//   const [showSideBar, setShowSideBar] = useState(false);
//   const [isFlowCreated, setIsFlowCreated] = useState(false); // NEW STATE
//   const [newConversationData, setNewConversationData] = useState(null); // NEW STATE
  
//   // Simplified branch tracking - using hybrid structure
//   const [currentPath, setCurrentPath] = useState({
//     choiceStack: [], // Stack of choice contexts: [{ actionId, optionIndex }]
//     isInBranch: false
//   });
  

  
//   // Actions Hook
//   const { saveFlowAction, autoSaveFlowAction, isPending, error, success, clearMessages } = useFlowActions();
  
//   // Auto-clear messages after 3 seconds
//   useEffect(() => {
//     if (success) {
//       const timer = setTimeout(() => {
//         clearMessages();
//       }, 3000);
//       return () => clearTimeout(timer);
//     }
//   }, [success, clearMessages]);

//   // Close sidebar on Escape key
//   useEffect(() => {
//     const handleEscape = (e) => {
//       if (e.key === 'Escape' && showSideBar) {
//         setShowSideBar(false);
//       }
//     };
    
//     document.addEventListener('keydown', handleEscape);
//     return () => document.removeEventListener('keydown', handleEscape);
//   }, [showSideBar]);

//   // Interface of the conversation flow - Includes the actions
//   //TODO: use metadata and real data of user, audience, topic, subTopic etc.
//   // then update it in the translation file
//   const [conversationFlow, setConversationFlow] = useState({
//     id: "", // ID created only after saving
//     name: t('newFlow'),
//     description: t('newFlowDescription'),
//     currentStep: "",
//     audience: t('generalAudience'),
//     topic: t('mentalHealth'),
//     subTopic: t('recovery'),
//     lastUpdated: new Date().toISOString(),   
//     metadata: {
//       createdBy: null, // User who created the conversation flow
//       specialty: null, // Specialty of the conversation flow
//       subSpecialty: null, // Sub specialty of the conversation flow
//       createdAt: new Date().toISOString(),
//     },
//     actions: [] // Contains the list of actions - the steps of the conversation flow 
//   });

//   // Debug function to print current branch structure
//   const debugBranchStructure = () => {
//     console.log('=== CURRENT BRANCH STRUCTURE DEBUG ===');
//     console.log('Current branch state:', currentPath);
//     console.log('Branches stack:');
//     currentPath.choiceStack.forEach((branch, index) => {
//       const choiceAction = conversationFlow.actions.find(a => a.id === branch.actionId);
//       const optionLabel = choiceAction?.content?.options[branch.optionIndex]?.label || 'N/A';
//       console.log(`  Level ${index}: Choice "${choiceAction?.content?.question || 'N/A'}" -> Option ${branch.optionIndex + 1} ("${optionLabel}")`);
//     });
//     console.log('=== END BRANCH STRUCTURE DEBUG ===');
//   };

//   // Add debug call before any major operation
//   if (currentPath.choiceStack.length > 0) {
//     debugBranchStructure();
//   }

//   // Generic function to add new action to conversation flow
//   const addNewAction = (actionType, actionData) => {
//     let actionContent;
    
//     // Switch statement to handle different action types
//     switch (actionType) {
//       case 'choice':
//         actionContent = {
//           question: actionData.question || '',
//           options: actionData.options.map(option => ({
//             id: option.id,
//             label: option.label
//           }))
//         };
//         break;
        
//       case 'video':
//         actionContent = {
//           url: actionData.url || '',
//           title: actionData.title || '',
//           description: actionData.description || ''
//         };
//         break;
        
//       case 'image':
//         actionContent = {
//           url: actionData.url || '',
//           alt: actionData.alt || '',
//           caption: actionData.caption || ''
//         };
//         break;
        
//       case 'text':
//         actionContent = {
//           content: actionData.content || ''
//         };
//         break;
        
//       case 'openQuestion':
//         actionContent = {
//           question: actionData.question || '',
//           answerType: actionData.answerType || 'text'
//         };
//         break;
        
//       case 'message':
//         actionContent = {
//           content: actionData.content || ''
//         };
//         break;
        
//       case 'chatGPT':
//         actionContent = {
//           question: actionData.question || '',
//           response: actionData.response || '',
//           hasResponse: actionData.hasResponse || false
//         };
//         break;
        
//       case 'uploadImage':
//         actionContent = {
//           selectedFile: actionData.selectedFile || null,
//           caption: actionData.caption || '',
//           hasImage: actionData.hasImage || false
//         };
//         break;
        
//       case 'uploadFile':
//         actionContent = {
//           selectedFile: actionData.selectedFile || null,
//           description: actionData.description || '',
//           hasFile: actionData.hasFile || false
//         };
//         break;
        
//       case 'endConversation':
//         actionContent = {
//           endMessage: actionData.endMessage || '',
//           isEndAction: actionData.isEndAction || false,
//           timestamp: actionData.timestamp || new Date().toISOString()
//         };
//         break;
        
//       case 'link':
//         actionContent = {
//           text: actionData.text || '',
//           url: actionData.url || ''
//         };
//         break;
        
//       case 'linkToExistingConversation':
//         actionContent = {
//           conversationId: actionData.conversationId || '',
//           conversationName: actionData.conversationName || '',
//           searchFilter: actionData.searchFilter || {}
//         };
//         break;
        
//       default:
//         console.warn(`Unknown action type: ${actionType}`);
//         actionContent = actionData; // fallback to raw data
//       }

//     const actionId = uuid();
//     const newAction = {
//       id: actionId,
//       type: actionType,
//       content: actionContent
//     };

//     // Add branches property for choice actions
//     if (actionType === 'choice') {
//       newAction.branches = {};
//       actionContent.options.forEach(option => {
//         newAction.branches[option.id] = [];
//       });
//     }

//     // Update conversationFlow based on current context
//     setConversationFlow(prev => {
//       const updatedActions = [...prev.actions];
      
//       if (currentPath.isInBranch && currentPath.choiceStack.length > 0) {
//         // We're in a branch - add to the appropriate branch
//         const { actionId: choiceId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//         const choiceActionIndex = updatedActions.findIndex(a => a.id === choiceId);
        
//         if (choiceActionIndex !== -1) {
//           const choiceAction = updatedActions[choiceActionIndex];
//           const optionId = choiceAction.content.options[optionIndex].id;
          
//           const updatedChoiceAction = {
//             ...choiceAction,
//             branches: {
//               ...choiceAction.branches,
//               [optionId]: [...choiceAction.branches[optionId], newAction]
//             }
//           };
          
//           updatedActions[choiceActionIndex] = updatedChoiceAction;
//         }
//       } else {
//         // Add to main flow
//         updatedActions.push(newAction);
//       }
      
//       const updatedFlow = {
//         ...prev,
//         actions: updatedActions
//       };
      
//       // Auto-save after state update - triggered by button click
//       setTimeout(() => {
//         autoSaveFlowAction(updatedFlow);
//       }, 0);
      
//       return updatedFlow;
//     });

//     // Handle post-action logic
//     if (actionType === 'choice') {
//       setTimeout(() => {
//         setCurrentPath({
//           choiceStack: [...currentPath.choiceStack, { actionId, optionIndex: 0 }],
//           isInBranch: true
//         });
//       }, 0);
//     }
    
//     // Handle pair navigation logic
//     if (!currentPath.isInBranch) {
//       const totalMainActions = conversationFlow.actions.filter(a => !currentPath.choiceStack.some(c => c.actionId === a.id)).length;
//       if ((totalMainActions + 1) % 2 === 0) {
//       setCurrentPairIndex(currentPairIndex + 1);
//       }
//     }
    
//     // Reset selection
//     setSelectedOption(null);
    
//     console.log(`Added new ${actionType} action:`, newAction);
//   };

//   // Helper function to get all actions in a specific branch (from hybrid structure)
//   const getBranchActions = (choiceAction, optionIndex) => {
//     if (!choiceAction.branches) return [];
//     const optionId = choiceAction.content.options[optionIndex]?.id;
//     return optionId ? choiceAction.branches[optionId] || [] : [];
//   };

//   // Helper function to get the last action in a branch
//   const getLastActionInBranch = (choiceAction, optionIndex) => {
//     const branchActions = getBranchActions(choiceAction, optionIndex);
//     return branchActions.length > 0 ? branchActions[branchActions.length - 1] : null;
//   };

//   // Helper function to get current action context for rendering
//   const getCurrentActionContext = () => {
//     if (currentPath.isInBranch && currentPath.choiceStack.length > 0) {
//       const { actionId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//       const choiceAction = conversationFlow.actions.find(a => a.id === actionId);
      
//       if (choiceAction) {
//         const lastBranchAction = getLastActionInBranch(choiceAction, optionIndex);
//         return lastBranchAction || choiceAction;
//       }
//     }
    
//     // Return last main flow action
//     return conversationFlow.actions[conversationFlow.actions.length - 1] || null;
//   };

//   // Helper function to get all actions in chronological order (main flow only for navigation)
//   const getAllMainFlowActions = () => {
//     return conversationFlow.actions || [];
//   };

//   // Helper function to find action by ID in both main flow and branches
//   const findActionById = (actionId) => {
//     // First check main flow
//     const mainAction = conversationFlow.actions.find(a => a.id === actionId);
//     if (mainAction) return mainAction;
    
//     // Then check in branches
//     for (const action of conversationFlow.actions) {
//       if (action.type === 'choice' && action.branches) {
//         for (const optionId in action.branches) {
//           const branchAction = action.branches[optionId].find(a => a.id === actionId);
//           if (branchAction) return branchAction;
//         }
//       }
//     }
    
//     return null;
//   };

//   // Helper function to get action label
//   const getActionLabel = (actionType) => {
//     return t(`actionTypes.${actionType}`) || actionType;
//   };

//   // Function to move to next answer
//   const moveToNextOption = () => {
//     console.log('=== MOVE TO NEXT OPTION CLICKED ===');
//     console.log('Current branch before move:', currentPath);
    
//     if (currentPath.isInBranch && currentPath.choiceStack.length > 0) {
//       const { actionId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//       console.log('Found choice action:', actionId);
      
//       if (actionId) {
//         const choiceAction = conversationFlow.actions.find(a => a.id === actionId);
//         console.log('Found choice action:', choiceAction);
        
//         const nextOptionIndex = optionIndex + 1;
//         const totalOptions = choiceAction.content.options.length;
        
//         console.log(`Current option: ${optionIndex + 1}, Next option: ${nextOptionIndex + 1}, Total options: ${totalOptions}`);
        
//         if (nextOptionIndex < totalOptions) {
//           // Update the current branch level (the last one in the stack) with the new option index
//           const newStack = [...currentPath.choiceStack];
//           newStack[newStack.length - 1] = { actionId, optionIndex: nextOptionIndex };
          
//           const newPath = {
//             choiceStack: newStack,
//             isInBranch: true
//           };
          
//           console.log('Setting new branch state:', newPath);
//           setCurrentPath(newPath);
          
//           // Reset selection to show new dropdown
//           setSelectedOption(null);
          

          
//           // Find which pair is at the end of all existing actions
//           // so we can start building from the correct point
//           const lastPairIndex = Math.floor(conversationFlow.actions.length / 2);
//           console.log('Moving to last pair index for new branch building:', lastPairIndex);
//           setCurrentPairIndex(lastPairIndex);
          
//           console.log(`✅ Successfully moved to option ${nextOptionIndex + 1} (${choiceAction.content.options[nextOptionIndex]?.label || 'N/A'})`);
//         } else {
//           console.log('❌ No more options available');
//         }
//       } else {
//         console.log('❌ Choice action not found');
//       }
//     } else {
//       console.log('❌ Not in branch or no choice action ID');
//     }
//   };

//   //TODO: fetch the options from the backend
//   const options = [
//     { label: t('actionTypes.choice'), value: 'choice' },
//     { label: t('actionTypes.openQuestion'), value: 'openQuestion' },
//     { label: t('actionTypes.message'), value: 'message' },
//     { label: t('actionTypes.chatGPT'), value: 'chatGPT' },
//     { label: t('actionTypes.uploadImage'), value: 'uploadImage' },
//     { label: t('actionTypes.uploadFile'), value: 'uploadFile' },
//     { label: t('actionTypes.link'), value: 'link' },
//     { label: t('actionTypes.linkToExistingConversation'), value: 'linkToExistingConversation' },
//     { label: t('actionTypes.linkToNewConversation'), value: 'linkToNewConversation' },
//     { label: t('actionTypes.endConversation'), value: 'endConversation' }
//   ];

//   // handle the dropdown click
//   const handleOptionClick = (option) => {
//     setSelectedOption(option);
//   };

//   // calculate the indexes of the current pair (main flow only)
//   const mainFlowActions = getAllMainFlowActions();
//   const leftStepIndex = currentPairIndex * 2;
//   const rightStepIndex = currentPairIndex * 2 + 1;

//   //the left step is the first step in the pair, and the right step is the second step in the pair
//   const leftStep = mainFlowActions[leftStepIndex] || null;
//   const rightStep = mainFlowActions[rightStepIndex] || null;

//   // Check if conversation has ended
//   const hasConversationEnded = () => {
//     if (currentPath.isInBranch && currentPath.choiceStack.length > 0) {
//       const { actionId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//       const choiceAction = conversationFlow.actions.find(a => a.id === actionId);
      
//       if (choiceAction) {
//         const lastBranchAction = getLastActionInBranch(choiceAction, optionIndex);
//         return lastBranchAction?.type === 'endConversation';
//       }
//     }
    
//     if (conversationFlow.actions.length === 0) return false;
    
//     const lastAction = conversationFlow.actions[conversationFlow.actions.length - 1];
    
//     // If last action is a choice, check if ALL branches have ended
//     if (lastAction.type === 'choice') {
//       return areAllChoiceBranchesCompleted(lastAction);
//     }
    
//     // Otherwise, check if it's an end conversation
//     return lastAction.type === 'endConversation';
//   };

//   // Helper function to check if all branches of a choice action are completed
//   const areAllChoiceBranchesCompleted = (choiceAction) => {
//     if (!choiceAction.content?.options || !choiceAction.branches) {
//       return false;
//     }
    
//     // Check each option - all must have at least one action and end with endConversation
//     for (let i = 0; i < choiceAction.content.options.length; i++) {
//       const branchActions = getBranchActions(choiceAction, i);
      
//       // Branch must have actions and the last one must be endConversation
//       if (branchActions.length === 0 || branchActions[branchActions.length - 1]?.type !== 'endConversation') {
//         return false;
//       }
//     }
    
//     return true;
//   };

//   // Calculate navigation boundaries properly
//   const totalPairs = Math.ceil(mainFlowActions.length / 2); // Total pairs that have at least one action
//   const lastPairIndex = Math.max(0, totalPairs - 1); // Index of the last pair that has actions
//   const isAtLastPair = currentPairIndex === lastPairIndex;
  
//   // Check if conversation has logically ended (only for showing forms, not for navigation)
//   const conversationLogicallyEnded = (() => {
//     if (conversationFlow.actions.length === 0) return false;
//     const lastAction = conversationFlow.actions[conversationFlow.actions.length - 1];
//     if (lastAction.type === 'choice') {
//       return areAllChoiceBranchesCompleted(lastAction);
//     }
//     return lastAction.type === 'endConversation';
//   })();
  
//   const isViewingExistingContent = currentPairIndex < lastPairIndex || (isAtLastPair && rightStep !== null);
  
//   // Navigation controls - arrows navigate only in main flow, regardless of branch status
//   const canGoBack = currentPairIndex > 0;
//   const canGoForward = currentPairIndex < lastPairIndex;

//   // Debug navigation (remove in production)
//   // console.log('=== NAVIGATION DEBUG ===');
//   // console.log('mainFlowActions.length:', mainFlowActions.length);
//   // console.log('totalPairs:', totalPairs);
//   // console.log('lastPairIndex:', lastPairIndex);
//   // console.log('currentPairIndex:', currentPairIndex);
//   // console.log('isViewingExistingContent:', isViewingExistingContent);

//   // handle the next/prev button click
//   const handleNextPrev = (direction) => {
//     if (direction === 'next') {
//       if (canGoForward) {
//         setCurrentPairIndex(currentPairIndex + 1);
//       }
//     } else {
//       if (canGoBack) {
//         setCurrentPairIndex(currentPairIndex - 1);
//       }
//     }
    
//     // Exit branch mode when navigating with arrows (back to main flow)
//     setCurrentPath({
//       choiceStack: [],
//       isInBranch: false
//     });
    
//     // reset the form when navigating
//     setSelectedOption(null);
//   };

//   // Handle input changes for the generic Input component
//   const handleInputChange = (name, value) => {
//     if (name === 'optionSelect') {
//       // Handle dropdown selection
//       const selectedOpt = options.find(opt => opt.label === value);
//       if (selectedOpt) {
//         handleOptionClick(selectedOpt);
//       }
//     }
//   };

//   // Handle navigation from sidebar - updated to handle branch navigation
//   const handleSidebarStepClick = (pairIndex, stepIndex, branchInfo = null) => {
//     console.log('=== SIDEBAR STEP CLICK ===');
//     console.log('pairIndex:', pairIndex, 'stepIndex:', stepIndex, 'branchInfo:', branchInfo);
//     console.log('Current branch before navigation:', currentPath);
    
//     setCurrentPairIndex(pairIndex);
//     setSelectedOption(null);
    
//     // If this is a branch option click, enter branch mode
//     if (branchInfo) {
//       console.log('Entering branch mode for option:', branchInfo);
//       setCurrentPath({
//         choiceStack: [{ actionId: branchInfo.actionId, optionIndex: branchInfo.optionIndex }],
//         isInBranch: true
//       });
//     } else if (stepIndex >= 0 && stepIndex < mainFlowActions.length) {
//       // Valid main flow action
//       const targetAction = mainFlowActions[stepIndex];
//       console.log('Navigating to main flow action:', targetAction);
      
//       // Reset to main flow navigation (exit branch mode when clicking on main actions)
//       setCurrentPath({
//         choiceStack: [],
//         isInBranch: false
//             });
//           } else {
//       // Invalid stepIndex or branch action - reset to main flow
//       setCurrentPath({
//         choiceStack: [],
//         isInBranch: false
//       });
//     }
    
//     // Close sidebar on mobile after navigation
//     setShowSideBar(false);
//   };

//   // show/hide the mobile side bar
//   const handleMobileSideBar = () => {
//     setShowSideBar(!showSideBar);
//   };

//   // Handle Flow Save Action
//   const handleSaveFlow = async () => {
//     try {
//       clearMessages(); // Clear previous messages
//       console.log('💾 מתחיל שמירת Flow:', conversationFlow);
      
//       const result = await saveFlowAction(conversationFlow);
      
//       // Update ID after successful save
//       if (result && result.data && result.data.id) {
//         setConversationFlow(prev => ({
//           ...prev,
//           id: result.data.id
//         }));
//       }
      
//       console.log('✅ Flow נשמר בהצלחה!', result);
      
//     } catch (err) {
//       console.error('❌ שגיאה בשמירת Flow:', err);
//       // Error is already handled in hook
//     }
//   };

//   const inBranchBuildingMode = currentPath.isInBranch;
//   let historyAction = leftStep;

//   if (inBranchBuildingMode && currentPath.choiceStack.length > 0) {
//     const activeBranch = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//     const choiceAction = conversationFlow.actions.find(a => a.id === activeBranch.actionId);
    
//     if (choiceAction) {
//       const branchActions = getBranchActions(choiceAction, activeBranch.optionIndex);
      
//       if (branchActions.length > 0) {
//         // Show the last action in the current branch as history
//         historyAction = branchActions[branchActions.length - 1];
//       } else {
//         // No actions in this branch yet, show the choice action itself
//         historyAction = choiceAction;
//       }
//     }
//   }

//   // Callback for AddNewFlow
//   const handleFlowCreated = (formData) => {
//     setNewConversationData(formData);
//     setIsFlowCreated(true);
//     setConversationFlow(prev => ({
//       ...prev,
//       id: formData.id,
//       name: formData.conversationName || prev.name,
//       topic: formData.mainTopic || prev.topic,
//       subTopic: formData.subTopic || prev.subTopic,
//       metadata: {
//         ...prev.metadata,
//         specialty: formData.mainTopic,
//         subSpecialty: formData.subTopic,
//         audience: {
//           gender: formData.gender,
//           ageRange: formData.ageRange
//         }
//       }
//     }));
//   };

//   return (
//     <div className={styles.container}>
//       {!isFlowCreated ? (
//         <AddNewFlow onFlowCreated={handleFlowCreated} />
//       ) : (
//         <>
//           <SubHeader 
//             onNext={() => handleNextPrev('next')}
//             onPrev={() => handleNextPrev('prev')}
//             onSave={handleSaveFlow}
//             conversationName={conversationFlow.name}
//             description={conversationFlow.description}
//             currentStep={conversationFlow.currentStep}
//             audience={newConversationData ? `${newConversationData.gender}, ${newConversationData.ageRange}` : conversationFlow.audience}
//             topic={conversationFlow.topic}
//             subTopic={conversationFlow.subTopic}
//             lastUpdated={conversationFlow.lastUpdated}
//             isPending={isPending}
//             error={error}
//             success={success}
//           />
//           <div className={styles.mainLayout}>
//             {/* Overlay backdrop for mobile sidebar */}
//             {showSideBar && <div className={styles.overlay} onClick={handleMobileSideBar} />}
            
//             {/* Navigation Sidebar */}
//             <div className={`${styles.sidebar} ${showSideBar ? styles.sidebarOpen : ''}`}>
//               <NavigationSidebar 
//                 conversationFlow={conversationFlow}
//                 currentPairIndex={currentPairIndex}
//                 onStepClick={handleSidebarStepClick}
//                 currentPath={currentPath}
//               />
//             </div>
            
//             <div className={styles.contentContainer}>
//               {/* Left column - always shows the left step if it exists */}
//               {historyAction && (
//                 <div className={styles.historyColumn}>
//                   <div className={styles.preview}>
//                     {/* after save, show the chosen question and answers */}
//                     <ActionRenderer 
//                       action={historyAction.type} 
//                       onSave={() => {}} // no action needed in disabled mode
//                       conversationFlow={conversationFlow}
//                       isDisabled={true}
//                       initialData={{...historyAction.content, id: historyAction.id}}
//                       currentPath={currentPath}
//                     />
//                   </div>
//                 </div>
//               )}

//               {historyAction && (
//                 <div className={styles.divider}>
//                   <img src={divider} alt="divider" />
//                 </div>
//               )}
              
//               {/* Right column*/}
//               <div className={styles.activeColumn}>
//                 {rightStep && !inBranchBuildingMode ? (
//                   //if is there a right step, show it
//                   <div className={styles.preview}>
//                       {/* after save, show the chosen question and answers */}
//                     <ActionRenderer 
//                       action={rightStep.type} 
//                       onSave={() => {}} // no action needed in disabled mode
//                       conversationFlow={conversationFlow}
//                       isDisabled={true}
//                       initialData={rightStep.content}
//                     />
//                   </div>
//                 ) : (
//                   //show the dropdown or form (only if we can add new actions - not viewing existing content or in branch mode)
//                   !hasConversationEnded() && (!isViewingExistingContent || inBranchBuildingMode) ? (
//                     <div className={styles.formContainer}>
//                       {/* כותרת להמשך עבור תשובה מסוימת */}
//                       {currentPath.isInBranch && currentPath.choiceStack.length > 0 && (() => {
//                         const { actionId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//                         const choiceAction = conversationFlow.actions.find(a => a.id === actionId);
//                         const currentOption = choiceAction?.content?.options[optionIndex];
                        
//                         if (currentOption && currentOption.label) {
//                           return (
//                             <div className={styles.branchHeader}>
//                               <h3>{t('continueForAnswer', { answerText: currentOption.label })}</h3>
//                             </div>
//                           );
//                         }
//                         return null;
//                       })()}
                      
//                       {/* dropdown */}
//                       <Input
//                         name="optionSelect"
//                         placeholder={t('selectAction')}
//                         isDropdown={true}
//                         options={options.map(opt => opt.label)}
//                         onChange={handleInputChange}
//                         value={selectedOption?.label || ''}
//                         label={t('typeOfAction')}
//                         icon={circleIcon}
//                         />
                      
//                       {/* sometimes ActionRenderer */}
//                       {selectedOption && (
//                         <ActionRenderer 
//                           action={selectedOption.value} 
//                           onSave={addNewAction}
//                           conversationFlow={conversationFlow}
//                           currentPath={currentPath}
//                           initialData={
//                             selectedOption.value === 'choice' && currentPath.isInBranch && currentPath.choiceStack.length > 0 ? 
//                               { id: currentPath.choiceStack[currentPath.choiceStack.length - 1].actionId } : 
//                             selectedOption.value === 'choice' ? 
//                               { isNewChoice: true } : 
//                             null
//                           }
//                         />
//                       )}
//                     </div>
//                   ) : hasConversationEnded() ? (
//                     <div className={styles.conversationEndedMessage}>
//                       <p>{t('conversationEndedMessage')}</p>
                      
//                       {/* כפתור למעבר לתשובה הבאה אם נדרש */}
//                       {hasConversationEnded() && currentPath.isInBranch && currentPath.choiceStack.length > 0 && (() => {
//                         const { actionId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//                         const choiceAction = conversationFlow.actions.find(a => a.id === actionId);
//                         return choiceAction && optionIndex + 1 < choiceAction.content.options.length;
//                       })() ? (
//                         <div className={styles.nextOptionContainer}>
//                           <p>{t('branchCompletedMessage')}</p>
//                           <button 
//                             onClick={moveToNextOption}
//                             className={styles.nextOptionButton}
//                           >
//                             {(() => {
//                               const nextAnswerNumber = currentPath.choiceStack[currentPath.choiceStack.length - 1].optionIndex + 2;
//                               const answerName = t(`answerNumbers.${nextAnswerNumber}`) || `${nextAnswerNumber}`;
//                               return t('continueToNextAnswer', { answerName });
//                             })()}
//                           </button>
//                         </div>
//                       ) : null}
//                     </div>
//                   ) : null
//                   //not showing anything if we are not in the last pair, and there is no right step
//                 )}
//               </div>
//             </div>
//           </div>
//           <img src={sideBar} alt="sideBar" className={styles.mobileSideBarIcon}  onClick={handleMobileSideBar}/>
//         </>
//       )}
//     </div>
//   );
// }

// export default FlowBuilder;
