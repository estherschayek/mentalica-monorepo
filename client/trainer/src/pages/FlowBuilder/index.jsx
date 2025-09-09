import React, { useEffect, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import Input from '../../../../commonClient/components/Input';
import ActionRenderer from '../../components/ActionRenderer/Index';
import SubHeader from '../../components/SubHeader';
import NavigationSidebar from '../../components/NavigationSidebar';
import divider from '../../../../commonClient/assets/dividerPointer.svg';
import sideBar from '../../../../commonClient/assets/sideBar.svg';
import circleIcon from "../../../../commonClient/assets/circle.svg"
import { useFlowActions } from '../../actions/useFlowActions';
import AddNewFlow from '../../components/AddNewFlow';

const FlowBuilder = () => {
  const { t } = useTranslation();
  const [selectedOption, setSelectedOption] = useState(null);
  const [currentPairIndex, setCurrentPairIndex] = useState(0);
  const [showSideBar, setShowSideBar] = useState(false);
  const [isFlowCreated, setIsFlowCreated] = useState(false); // NEW STATE
  const [newConversationData, setNewConversationData] = useState(null); // NEW STATE
  
  // Simplified branch tracking - using hybrid structure
  const [currentPath, setCurrentPath] = useState({
    choiceStack: [], // Stack of choice contexts: [{ actionId, optionIndex }]
    isInBranch: false
  });
  
  // Pointer to active action for direct rendering
  const [activeActionPointer, setActiveActionPointer] = useState(null);
  

  
  // Actions Hook
  const { saveFlowAction, autoSaveFlowAction, isPending, error, success, clearMessages } = useFlowActions();
  
  // Auto-clear messages after 3 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        clearMessages();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success, clearMessages]);

  // Close sidebar on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && showSideBar) {
        setShowSideBar(false);
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showSideBar]);

  // Interface of the conversation flow - Includes the actions
  //TODO: use metadata and real data of user, audience, topic, subTopic etc.
  // then update it in the translation file
  const [conversationFlow, setConversationFlow] = useState({
    id: "", // ID created only after saving
    name: t('newFlow'),
    description: t('newFlowDescription'),
    currentStep: "",
    audience: t('generalAudience'),
    topic: t('mentalHealth'),
    subTopic: t('recovery'),
    lastUpdated: new Date().toISOString(),   
    metadata: {
      createdBy: null, // User who created the conversation flow
      specialty: null, // Specialty of the conversation flow
      subSpecialty: null, // Sub specialty of the conversation flow
      createdAt: new Date().toISOString(),
    },
    actions: [] // Contains the list of actions - the steps of the conversation flow 
  });

  // Debug function to print current branch structure
  const debugBranchStructure = () => {
    console.log('=== CURRENT BRANCH STRUCTURE DEBUG ===');
    console.log('Current branch state:', currentPath);
    console.log('Branches stack:');
    currentPath.choiceStack.forEach((branch, index) => {
      const choiceAction = conversationFlow.actions.find(a => a.id === branch.actionId);
      const optionLabel = choiceAction?.content?.options[branch.optionIndex]?.label || 'N/A';
      console.log(`  Level ${index}: Choice "${choiceAction?.content?.question || 'N/A'}" -> Option ${branch.optionIndex + 1} ("${optionLabel}")`);
    });
    console.log('=== END BRANCH STRUCTURE DEBUG ===');
  };

  // Add debug call before any major operation
  if (currentPath.choiceStack.length > 0) {
    debugBranchStructure();
  }

  // Generic function to add new action to conversation flow
  const addNewAction = (actionType, actionData) => {
    // Smart guard: allow adding only at the tail of the current context and not after endConversation
    try {
      // Resolve current context array (main or current branch)
      let contextArray = conversationFlow.actions;
      const inBranchCtx = currentPath.isInBranch && currentPath.choiceStack.length > 0;
      if (inBranchCtx) {
        // Traverse to deepest branch array
        let current = conversationFlow.actions;
        for (let i = 0; i < currentPath.choiceStack.length; i++) {
          const { actionId, optionIndex } = currentPath.choiceStack[i];
          const choice = current.find(a => a.id === actionId);
          if (!choice) break;
          const optionId = choice.content?.options?.[optionIndex]?.id;
          if (!optionId) break;
          current = choice.branches?.[optionId] || [];
        }
        contextArray = current;
      }

      const lastIndex = contextArray.length - 1;
      const lastActionInContext = lastIndex >= 0 ? contextArray[lastIndex] : null;
      // Do not allow adding after endConversation
      if (lastActionInContext && lastActionInContext.type === 'endConversation') {
        console.warn('Blocked: cannot add after endConversation');
        return;
      }
      // In main context: if last action is a choice and all its branches are completed, treat as flow-ended
      if (!inBranchCtx && lastActionInContext && lastActionInContext.type === 'choice') {
        if (areAllChoiceBranchesCompleted(lastActionInContext)) {
          console.warn('Blocked: all branches of last choice are completed; no need for additional endConversation');
          return;
        }
      }
      // If a specific action is selected, ensure it's the last in its context
      if (activeActionPointer) {
        if (activeActionPointer.type === 'main') {
          if (activeActionPointer.actionIndex < lastIndex) {
            console.warn('Blocked: cannot insert between existing actions in main flow');
            return;
          }
        } else if (activeActionPointer.type === 'branch') {
          // Find the branch array and index for the pointed action
          let current = conversationFlow.actions;
          for (let i = 0; i < (activeActionPointer.branchPath?.length || 0); i++) {
            const { actionId, optionIndex } = activeActionPointer.branchPath[i];
            const choice = current.find(a => a.id === actionId);
            if (!choice) break;
            const optionId = choice.content?.options?.[optionIndex]?.id;
            if (!optionId) break;
            current = choice.branches?.[optionId] || [];
          }
          const idx = current.findIndex(a => a.id === activeActionPointer.actionId);
          if (idx >= 0 && idx < current.length - 1) {
            console.warn('Blocked: cannot insert between existing actions in branch');
            return;
          }
        }
      }
    } catch (e) {
      console.warn('Guard check failed, proceeding safely', e);
    }
    let actionContent;
    
    // Switch statement to handle different action types
    switch (actionType) {
      case 'choice':
        actionContent = {
          question: actionData.question || '',
          options: actionData.options.map(option => ({
            id: option.id,
            label: option.label
          }))
        };
        break;
        
      case 'video':
        actionContent = {
          url: actionData.url || '',
          title: actionData.title || '',
          description: actionData.description || ''
        };
        break;
        
      case 'image':
        actionContent = {
          url: actionData.url || '',
          alt: actionData.alt || '',
          caption: actionData.caption || ''
        };
        break;
        
      case 'text':
        actionContent = {
          content: actionData.content || ''
        };
        break;
        
      case 'openQuestion':
        actionContent = {
          question: actionData.question || '',
          answerType: actionData.answerType || 'text'
        };
        break;
        
      case 'message':
        actionContent = {
          content: actionData.content || ''
        };
        break;
        
      case 'chatGPT':
        actionContent = {
          question: actionData.question || '',
          response: actionData.response || '',
          hasResponse: actionData.hasResponse || false
        };
        break;
        
      case 'uploadImage':
        actionContent = {
          selectedFile: actionData.selectedFile || null,
          caption: actionData.caption || '',
          hasImage: actionData.hasImage || false
        };
        break;
        
      case 'uploadFile':
        actionContent = {
          selectedFile: actionData.selectedFile || null,
          description: actionData.description || '',
          hasFile: actionData.hasFile || false
        };
        break;
        
      case 'endConversation':
        actionContent = {
          endMessage: actionData.endMessage || '',
          isEndAction: actionData.isEndAction || false,
          timestamp: actionData.timestamp || new Date().toISOString()
        };
        break;
        
      case 'link':
        actionContent = {
          text: actionData.text || '',
          url: actionData.url || ''
        };
        break;
        
      case 'linkToExistingConversation':
        actionContent = {
          conversationId: actionData.conversationId || '',
          conversationName: actionData.conversationName || '',
          searchFilter: actionData.searchFilter || {}
        };
        break;
        
      default:
        console.warn(`Unknown action type: ${actionType}`);
        actionContent = actionData; // fallback to raw data
      }

    const actionId = uuid();
    const newAction = {
      id: actionId,
      type: actionType,
      content: actionContent
    };

    // Add branches property for choice actions
    if (actionType === 'choice') {
      newAction.branches = {};
      actionContent.options.forEach(option => {
        newAction.branches[option.id] = [];
      });
    }

    // Update conversationFlow based on current context
    setConversationFlow(prev => {
      const updatedActions = currentPath.isInBranch && currentPath.choiceStack.length > 0
        ? insertActionAtCurrentPath(prev.actions, currentPath.choiceStack, newAction)
        : [...prev.actions, newAction];
      
      const updatedFlow = {
        ...prev,
        actions: updatedActions
      };
      
      // Auto-save after state update - triggered by button click
      setTimeout(() => {
        autoSaveFlowAction(updatedFlow);
      }, 0);
      
      return updatedFlow;
    });

    // Handle post-action logic
    if (actionType === 'choice') {
      setTimeout(() => {
        setCurrentPath({
          choiceStack: [...currentPath.choiceStack, { actionId, optionIndex: 0 }],
          isInBranch: true
        });
      }, 0);
    } else if (currentPath.isInBranch && actionType === 'endConversation') {
      // After ending a branch, find the next incomplete branch in the hierarchy
      setTimeout(() => {
        const findNextIncompleteBranch = (stack) => {
          // Work backwards through the stack to find the deepest incomplete choice
          for (let depth = stack.length - 1; depth >= 0; depth--) {
            const { actionId, optionIndex } = stack[depth];
            
            // Find the choice action at this depth
            let choiceAction = null;
            if (depth === 0) {
              choiceAction = conversationFlow.actions.find(a => a.id === actionId);
            } else {
              // Navigate to the correct nested choice
              const parentPath = stack.slice(0, depth);
              let current = conversationFlow.actions;
              for (const pathItem of parentPath) {
                const choice = current.find(a => a.id === pathItem.actionId);
                if (!choice) return null;
                const optionId = choice.content.options[pathItem.optionIndex]?.id;
                if (!optionId) return null;
                current = choice.branches[optionId] || [];
              }
              choiceAction = current.find(a => a.id === actionId);
            }
            
            if (!choiceAction) continue;
            const totalOptions = choiceAction.content?.options?.length || 0;
            const nextOptionIndex = optionIndex + 1;
            
            if (nextOptionIndex < totalOptions) {
              // Found next option at this level
              const newStack = [...stack];
              newStack[depth] = { actionId, optionIndex: nextOptionIndex };
              // Remove all deeper levels (they're completed)
              return newStack.slice(0, depth + 1);
            }
            // This level is complete, continue checking parent levels
          }
          return null; // All branches completed
        };
        
        const nextPath = findNextIncompleteBranch(currentPath.choiceStack);
        if (nextPath) {
          setCurrentPath({ choiceStack: nextPath, isInBranch: true });
          setActiveActionPointer(null);
        } else {
          // All branches completed - exit branch mode
          setCurrentPath({ choiceStack: [], isInBranch: false });
          setActiveActionPointer(null);
        }
      }, 0);
    }
    
    // Handle pair navigation logic
    if (!currentPath.isInBranch) {
      const totalMainActions = conversationFlow.actions.filter(a => !currentPath.choiceStack.some(c => c.actionId === a.id)).length;
      if ((totalMainActions + 1) % 2 === 0) {
      setCurrentPairIndex(currentPairIndex + 1);
      }
    }
    
    // Reset selection
    setSelectedOption(null);
    
    console.log(`Added new ${actionType} action:`, newAction);
  };

  // Helper function to get all actions in a specific branch (from hybrid structure)
  const getBranchActions = (choiceAction, optionIndex) => {
    if (!choiceAction.branches) return [];
    const optionId = choiceAction.content.options[optionIndex]?.id;
    return optionId ? choiceAction.branches[optionId] || [] : [];
  };

  // Insert a new action into a nested branch path (supports arbitrarily deep nesting)
  const insertActionAtCurrentPath = (actionsArray, choiceStack, newAction) => {
    if (!choiceStack || choiceStack.length === 0) {
      return [...actionsArray, newAction];
    }
    
    const recur = (arr, depth) => {
      const { actionId, optionIndex } = choiceStack[depth];
      const idx = arr.findIndex(a => a.id === actionId);
      if (idx === -1) {
        return arr; // Path invalid; return original
      }
      const choiceNode = arr[idx];
      const optionId = choiceNode.content.options[optionIndex]?.id;
      if (!optionId) return arr;
      const branchArr = choiceNode.branches[optionId] || [];
      
      if (depth === choiceStack.length - 1) {
        const newBranchArr = [...branchArr, newAction];
        const updatedChoice = {
          ...choiceNode,
          branches: {
            ...choiceNode.branches,
            [optionId]: newBranchArr
          }
        };
        const newArr = [...arr];
        newArr[idx] = updatedChoice;
        return newArr;
      }
      
      const updatedBranchArr = recur(branchArr, depth + 1);
      if (updatedBranchArr === branchArr) return arr;
      const updatedChoice = {
        ...choiceNode,
        branches: {
          ...choiceNode.branches,
          [optionId]: updatedBranchArr
        }
      };
      const newArr = [...arr];
      newArr[idx] = updatedChoice;
      return newArr;
    };
    
    return recur(actionsArray, 0);
  };

  // Helper function to get the last action in a branch
  const getLastActionInBranch = (choiceAction, optionIndex) => {
    const branchActions = getBranchActions(choiceAction, optionIndex);
    return branchActions.length > 0 ? branchActions[branchActions.length - 1] : null;
  };

  // Resolve action node by pointer
  const resolveActionByPointer = (pointer) => {
    if (!pointer) return null;
    if (pointer.type === 'main') {
      return conversationFlow.actions[pointer.actionIndex] || null;
    }
    if (pointer.type === 'branch') {
      if (!pointer.branchPath || pointer.branchPath.length === 0) return null;
      const last = pointer.branchPath[pointer.branchPath.length - 1];
      const choiceAction = conversationFlow.actions.find(a => a.id === last.actionId);
      if (!choiceAction) return null;
      const actionsInBranch = getBranchActions(choiceAction, last.optionIndex);
      return actionsInBranch.find(a => a.id === pointer.actionId) || null;
    }
    return null;
  };

  // Get previous action in the same context (for History column)
  const getPreviousActionForPointer = (pointer) => {
    if (!pointer) return null;
    if (pointer.type === 'main') {
      const prevIndex = (pointer.actionIndex || 0) - 1;
      return prevIndex >= 0 ? conversationFlow.actions[prevIndex] : null;
    }
    if (pointer.type === 'branch') {
      if (!pointer.branchPath || pointer.branchPath.length === 0) return null;
      const last = pointer.branchPath[pointer.branchPath.length - 1];
      const choiceAction = conversationFlow.actions.find(a => a.id === last.actionId);
      if (!choiceAction) return null;
      const actionsInBranch = getBranchActions(choiceAction, last.optionIndex);
      const idx = actionsInBranch.findIndex(a => a.id === pointer.actionId);
      if (idx > 0) return actionsInBranch[idx - 1];
      // If first in branch, show the choice action itself as history
      return choiceAction;
    }
    return null;
  };

  // Helper function to get all actions in chronological order (main flow only for navigation)
  const getAllMainFlowActions = () => {
    return conversationFlow.actions || [];
  };

  // Helper function to find action by ID in both main flow and branches
  const findActionById = (actionId) => {
    // First check main flow
    const mainAction = conversationFlow.actions.find(a => a.id === actionId);
    if (mainAction) return mainAction;
    
    // Then check in branches
    for (const action of conversationFlow.actions) {
      if (action.type === 'choice' && action.branches) {
        for (const optionId in action.branches) {
          const branchAction = action.branches[optionId].find(a => a.id === actionId);
          if (branchAction) return branchAction;
        }
      }
    }
    
    return null;
  };

  // Helper function to get action label
  const getActionLabel = (actionType) => {
    return t(`actionTypes.${actionType}`) || actionType;
  };

  // Function to move to next answer
  const moveToNextOption = () => {
    console.log('=== MOVE TO NEXT OPTION CLICKED ===');
    console.log('Current branch before move:', currentPath);
    
    if (currentPath.isInBranch && currentPath.choiceStack.length > 0) {
      const { actionId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
      console.log('Found choice action:', actionId);
      
      if (actionId) {
        const choiceAction = conversationFlow.actions.find(a => a.id === actionId);
        console.log('Found choice action:', choiceAction);
        
        const nextOptionIndex = optionIndex + 1;
        const totalOptions = choiceAction.content.options.length;
        
        console.log(`Current option: ${optionIndex + 1}, Next option: ${nextOptionIndex + 1}, Total options: ${totalOptions}`);
        
        if (nextOptionIndex < totalOptions) {
          // Update the current branch level (the last one in the stack) with the new option index
          const newStack = [...currentPath.choiceStack];
          newStack[newStack.length - 1] = { actionId, optionIndex: nextOptionIndex };
          
          const newPath = {
            choiceStack: newStack,
            isInBranch: true
          };
          
          console.log('Setting new branch state:', newPath);
          setCurrentPath(newPath);
          
          // Reset selection to show new dropdown
          setSelectedOption(null);
          

          
          // Find which pair is at the end of all existing actions
          // so we can start building from the correct point
          const lastPairIndex = Math.floor(conversationFlow.actions.length / 2);
          console.log('Moving to last pair index for new branch building:', lastPairIndex);
          setCurrentPairIndex(lastPairIndex);
          
          console.log(`✅ Successfully moved to option ${nextOptionIndex + 1} (${choiceAction.content.options[nextOptionIndex]?.label || 'N/A'})`);
        } else {
          console.log('❌ No more options available');
        }
      } else {
        console.log('❌ Choice action not found');
      }
    } else {
      console.log('❌ Not in branch or no choice action ID');
    }
  };

  //TODO: fetch the options from the backend
  const options = [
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

  // handle the dropdown click
  const handleOptionClick = (option) => {
    setSelectedOption(option);
  };

  // calculate the indexes of the current pair (main flow only)
  const mainFlowActions = getAllMainFlowActions();
  const leftStepIndex = currentPairIndex * 2;
  const rightStepIndex = currentPairIndex * 2 + 1;

  //the left step is the first step in the pair, and the right step is the second step in the pair
  const leftStep = mainFlowActions[leftStepIndex] || null;
  const rightStep = mainFlowActions[rightStepIndex] || null;

  // Check if conversation has ended - only for the ENTIRE flow, not individual branches
  const hasConversationEnded = () => {
    if (conversationFlow.actions.length === 0) return false;
    
    // If we're NOT in branch mode, check if the main flow has ended
    if (!currentPath.isInBranch) {
      const lastAction = conversationFlow.actions[conversationFlow.actions.length - 1];
      if (lastAction.type === 'choice') {
        return areAllChoiceBranchesCompleted(lastAction);
      }
      return lastAction.type === 'endConversation';
    }
    
    // If we're in branch mode, the conversation hasn't ended (we can always continue in parent branches)
    return false;
  };
  
  // Check if the current specific branch has ended (for showing "move to next branch" button)
  const hasCurrentBranchEnded = () => {
    if (!currentPath.isInBranch || currentPath.choiceStack.length === 0) return false;
    
    const { actionId, optionIndex } = currentPath.choiceStack[currentPath.choiceStack.length - 1];
    const choiceAction = conversationFlow.actions.find(a => a.id === actionId);
    if (!choiceAction) return false;
    const lastBranchAction = getLastActionInBranch(choiceAction, optionIndex);
    if (lastBranchAction?.type === 'choice') return false;
    return lastBranchAction?.type === 'endConversation';
  };
  
  // Check if we can add actions at the current position (not after endConversation)
  const canAddActionsAtCurrentPosition = () => {
    // Compute context (main or current branch)
    let contextArray = conversationFlow.actions;
    const inBranchCtx = currentPath.isInBranch && currentPath.choiceStack.length > 0;
    if (inBranchCtx) {
      let current = conversationFlow.actions;
      for (let i = 0; i < currentPath.choiceStack.length; i++) {
        const { actionId, optionIndex } = currentPath.choiceStack[i];
        const choice = current.find(a => a.id === actionId);
        if (!choice) break;
        const optionId = choice.content?.options?.[optionIndex]?.id;
        if (!optionId) break;
        current = choice.branches?.[optionId] || [];
      }
      contextArray = current;
    }
    const lastIndex = contextArray.length - 1;
    const lastAction = lastIndex >= 0 ? contextArray[lastIndex] : null;
    if (lastAction && lastAction.type === 'endConversation') return false;
    // In main context: if last action is a completed choice, block adding (flow ended)
    if (!inBranchCtx && lastAction && lastAction.type === 'choice' && areAllChoiceBranchesCompleted(lastAction)) {
      return false;
    }

    // If pointer exists, only allow when pointing at last action in its context
    if (activeActionPointer) {
      if (activeActionPointer.type === 'main') {
        return activeActionPointer.actionIndex >= lastIndex; // last or empty
      }
      if (activeActionPointer.type === 'branch') {
        let current = conversationFlow.actions;
        for (let i = 0; i < (activeActionPointer.branchPath?.length || 0); i++) {
          const { actionId, optionIndex } = activeActionPointer.branchPath[i];
          const choice = current.find(a => a.id === actionId);
          if (!choice) return false;
          const optionId = choice.content?.options?.[optionIndex]?.id;
          if (!optionId) return false;
          current = choice.branches?.[optionId] || [];
        }
        const idx = current.findIndex(a => a.id === activeActionPointer.actionId);
        return idx === current.length - 1 || current.length === 0;
      }
    }
    
    // No pointer: allow only when we are at tail (rightStep is null in main, or building mode in branch)
    if (inBranchCtx) {
      return true; // in branch building mode, we append at tail
    }
    // main flow: allow only at last pair tail
    return rightStep === null; // when there's no right step, we're at tail of pair
  };

  // Helper function to check if all branches of a choice action are completed
  const areAllChoiceBranchesCompleted = (choiceAction) => {
    if (!choiceAction.content?.options || !choiceAction.branches) return false;
    // Each option's branch must end with endConversation; if last action is a nested choice, it's not complete
    for (let i = 0; i < choiceAction.content.options.length; i++) {
      const branchActions = getBranchActions(choiceAction, i);
      if (branchActions.length === 0) return false;
      const last = branchActions[branchActions.length - 1];
      if (last.type === 'choice') return false;
      if (last.type !== 'endConversation') return false;
    }
    return true;
  };

  // Calculate navigation boundaries properly
  const totalPairs = Math.ceil(mainFlowActions.length / 2); // Total pairs that have at least one action
  const lastPairIndex = Math.max(0, totalPairs - 1); // Index of the last pair that has actions
  const isAtLastPair = currentPairIndex === lastPairIndex;
  
  // Check if conversation has logically ended (only for showing forms, not for navigation)
  const conversationLogicallyEnded = (() => {
    if (conversationFlow.actions.length === 0) return false;
    const lastAction = conversationFlow.actions[conversationFlow.actions.length - 1];
    if (lastAction.type === 'choice') {
      return areAllChoiceBranchesCompleted(lastAction);
    }
    return lastAction.type === 'endConversation';
  })();
  
  const isViewingExistingContent = currentPairIndex < lastPairIndex || (isAtLastPair && rightStep !== null);
  
  // Navigation controls - arrows navigate only in main flow, regardless of branch status
  const canGoBack = currentPairIndex > 0;
  const canGoForward = currentPairIndex < lastPairIndex;

  // Debug navigation (remove in production)
  // console.log('=== NAVIGATION DEBUG ===');
  // console.log('mainFlowActions.length:', mainFlowActions.length);
  // console.log('totalPairs:', totalPairs);
  // console.log('lastPairIndex:', lastPairIndex);
  // console.log('currentPairIndex:', currentPairIndex);
  // console.log('isViewingExistingContent:', isViewingExistingContent);

  // handle the next/prev button click
  const handleNextPrev = (direction) => {
    if (direction === 'next') {
      if (canGoForward) {
        setCurrentPairIndex(currentPairIndex + 1);
      }
    } else {
      if (canGoBack) {
        setCurrentPairIndex(currentPairIndex - 1);
      }
    }
    
    // Exit branch mode when navigating with arrows (back to main flow)
    setCurrentPath({
      choiceStack: [],
      isInBranch: false
    });
    
    // reset the form when navigating
    setSelectedOption(null);
  };

  // Handle input changes for the generic Input component
  const handleInputChange = (name, value) => {
    if (name === 'optionSelect') {
      // Handle dropdown selection
      const selectedOpt = options.find(opt => opt.label === value);
      if (selectedOpt) {
        handleOptionClick(selectedOpt);
      }
    }
  };

  // Handle navigation from sidebar - updated to handle deep navigation
  const handleSidebarStepClick = (nav) => {
    // nav can be: {type:'main', actionIndex, pairIndex} |
    //             {type:'option', branchPath, choiceId, optionIndex, choicePairIndex, actionIndex} |
    //             {type:'branchAction', branchPath, actionId}
    setSelectedOption(null);
    
    if (nav.type === 'main') {
      setCurrentPairIndex(nav.pairIndex);
      setCurrentPath({ choiceStack: [], isInBranch: false });
      setActiveActionPointer({ type: 'main', actionIndex: nav.actionIndex });
    } else if (nav.type === 'option') {
      const newPath = {
        choiceStack: nav.branchPath.map(p => ({ actionId: p.actionId, optionIndex: p.optionIndex })),
        isInBranch: true
      };
      setCurrentPath(newPath);
      setCurrentPairIndex(nav.choicePairIndex);
      setActiveActionPointer(null);
    } else if (nav.type === 'branchAction') {
      setCurrentPath({
        choiceStack: nav.branchPath.map(p => ({ actionId: p.actionId, optionIndex: p.optionIndex })),
        isInBranch: true
      });
      setActiveActionPointer({ type: 'branch', branchPath: nav.branchPath, actionId: nav.actionId });
    }
    
    // Close sidebar on mobile after navigation
    setShowSideBar(false);
  };

  // show/hide the mobile side bar
  const handleMobileSideBar = () => {
    setShowSideBar(!showSideBar);
  };

  // Handle Flow Save Action
  const handleSaveFlow = async () => {
    try {
      clearMessages(); // Clear previous messages
      console.log('💾 מתחיל שמירת Flow:', conversationFlow);
      
      const result = await saveFlowAction(conversationFlow);
      
      // Update ID after successful save
      if (result && result.data && result.data.id) {
        setConversationFlow(prev => ({
          ...prev,
          id: result.data.id
        }));
      }
      
      console.log('✅ Flow נשמר בהצלחה!', result);
      
    } catch (err) {
      console.error('❌ שגיאה בשמירת Flow:', err);
      // Error is already handled in hook
    }
  };

  const inBranchBuildingMode = currentPath.isInBranch;
  let historyAction = null;

  // Prefer history relative to an explicitly selected action
  const pointed = resolveActionByPointer(activeActionPointer);
  if (pointed) {
    historyAction = getPreviousActionForPointer(activeActionPointer);
  } else {
    // Fallbacks to previous logic
    historyAction = leftStep;
  }

  if (inBranchBuildingMode && currentPath.choiceStack.length > 0) {
    const activeBranch = currentPath.choiceStack[currentPath.choiceStack.length - 1];
    const choiceAction = conversationFlow.actions.find(a => a.id === activeBranch.actionId);
    
    if (choiceAction) {
      const branchActions = getBranchActions(choiceAction, activeBranch.optionIndex);
      
      if (!pointed) {
        // Only when not explicitly pointing to an action, use the old fallback
        if (branchActions.length > 0) {
          historyAction = branchActions[branchActions.length - 1];
        } else {
          historyAction = choiceAction;
        }
      }
    }
  }

  // Callback for AddNewFlow
  const handleFlowCreated = (formData) => {
    setNewConversationData(formData);
    setIsFlowCreated(true);
    setConversationFlow(prev => ({
      ...prev,
      id: formData.id,
      name: formData.conversationName || prev.name,
      topic: formData.mainTopic || prev.topic,
      subTopic: formData.subTopic || prev.subTopic,
      metadata: {
        ...prev.metadata,
        specialty: formData.mainTopic,
        subSpecialty: formData.subTopic,
        audience: {
          gender: formData.gender,
          ageRange: formData.ageRange
        }
      }
    }));
  };

  return (
    <div className={styles.container}>
      {!isFlowCreated ? (
        <AddNewFlow onFlowCreated={handleFlowCreated} />
      ) : (
        <>
          <SubHeader 
            onNext={() => handleNextPrev('next')}
            onPrev={() => handleNextPrev('prev')}
            onSave={handleSaveFlow}
            conversationName={conversationFlow.name}
            description={conversationFlow.description}
            currentStep={conversationFlow.currentStep}
            audience={newConversationData ? `${newConversationData.gender}, ${newConversationData.ageRange}` : conversationFlow.audience}
            topic={conversationFlow.topic}
            subTopic={conversationFlow.subTopic}
            lastUpdated={conversationFlow.lastUpdated}
            isPending={isPending}
            error={error}
            success={success}
          />
          <div className={styles.mainLayout}>
            {/* Overlay backdrop for mobile sidebar */}
            {showSideBar && <div className={styles.overlay} onClick={handleMobileSideBar} />}
            
            {/* Navigation Sidebar */}
            <div className={`${styles.sidebar} ${showSideBar ? styles.sidebarOpen : ''}`}>
              <NavigationSidebar 
                conversationFlow={conversationFlow}
                currentPairIndex={currentPairIndex}
                onStepClick={handleSidebarStepClick}
                currentPath={currentPath}
                activeActionPointer={activeActionPointer}
              />
            </div>
            
            <div className={styles.contentContainer}>
              {/* Left column - always shows the left step if it exists */}
              {historyAction && (
                <div className={styles.historyColumn}>
                  <div className={styles.preview}>
                    {/* after save, show the chosen question and answers */}
                    <ActionRenderer 
                      action={historyAction.type} 
                      onSave={() => {}} // no action needed in disabled mode
                      conversationFlow={conversationFlow}
                      isDisabled={true}
                      initialData={{...historyAction.content, id: historyAction.id}}
                      currentPath={currentPath}
                    />
                  </div>
                </div>
              )}

              {historyAction && (
                <div className={styles.divider}>
                  <img src={divider} alt="divider" />
                </div>
              )}
              
              {/* Right column*/}
              <div className={styles.activeColumn}>
                {(() => {
                  // If there is an explicit active pointer, render exactly that action
                  const pointed = resolveActionByPointer(activeActionPointer);
                  if (pointed) {
                    return (
                      <div className={styles.preview}>
                        <ActionRenderer 
                          action={pointed.type} 
                          onSave={() => {}} // no action needed in disabled mode
                          conversationFlow={conversationFlow}
                          isDisabled={true}
                          initialData={pointed.content}
                        />
                      </div>
                    );
                  }
                  
                  // Fallback: show right step in main flow when not in branch mode
                  if (rightStep && !inBranchBuildingMode) {
                    return (
                      <div className={styles.preview}>
                        <ActionRenderer 
                          action={rightStep.type} 
                          onSave={() => {}} // no action needed in disabled mode
                          conversationFlow={conversationFlow}
                          isDisabled={true}
                          initialData={rightStep.content}
                        />
                      </div>
                    );
                  }
                  return null;
                })()}
                {
                  // Show the dropdown or form strictly based on tail-position and endConversation rules
                  canAddActionsAtCurrentPosition() ? (
                    <div className={styles.formContainer}>
                      {/* כותרת להמשך עבור תשובה מסוימת */}
                      {currentPath.isInBranch && currentPath.choiceStack.length > 0 && (() => {
                        // Show the full path for nested branches
                        const pathLabels = [];
                        for (let i = 0; i < currentPath.choiceStack.length; i++) {
                          const { actionId, optionIndex } = currentPath.choiceStack[i];
                          let choiceAction = null;
                          
                          if (i === 0) {
                            choiceAction = conversationFlow.actions.find(a => a.id === actionId);
                          } else {
                            // Navigate to nested choice
                            const parentPath = currentPath.choiceStack.slice(0, i);
                            let current = conversationFlow.actions;
                            for (const pathItem of parentPath) {
                              const choice = current.find(a => a.id === pathItem.actionId);
                              if (!choice) break;
                              const optionId = choice.content.options[pathItem.optionIndex]?.id;
                              if (!optionId) break;
                              current = choice.branches[optionId] || [];
                            }
                            choiceAction = current.find(a => a.id === actionId);
                          }
                          
                          const currentOption = choiceAction?.content?.options[optionIndex];
                          if (currentOption?.label) {
                            pathLabels.push(currentOption.label);
                          }
                        }
                        
                        if (pathLabels.length > 0) {
                          const pathText = pathLabels.join(' → ');
                          return (
                            <div className={styles.branchHeader}>
                              <h3>{t('continueForAnswer', { answerText: pathText })}</h3>
                            </div>
                          );
                        }
                        return null;
                      })()}
                      
                      {/* dropdown */}
                      <Input
                        name="optionSelect"
                        placeholder={t('selectAction')}
                        isDropdown={true}
                        options={options.map(opt => opt.label)}
                        onChange={handleInputChange}
                        value={selectedOption?.label || ''}
                        label={t('typeOfAction')}
                        icon={circleIcon}
                        />
                      
                      {/* sometimes ActionRenderer */}
                      {selectedOption && (
                        <ActionRenderer 
                          action={selectedOption.value} 
                          onSave={addNewAction}
                          conversationFlow={conversationFlow}
                          currentPath={currentPath}
                          initialData={
                            selectedOption.value === 'choice' && currentPath.isInBranch && currentPath.choiceStack.length > 0 ? 
                              { id: currentPath.choiceStack[currentPath.choiceStack.length - 1].actionId } : 
                            selectedOption.value === 'choice' ? 
                              { isNewChoice: true } : 
                            null
                          }
                        />
                      )}
                    </div>
                  ) : hasCurrentBranchEnded() ? (
                    <div className={styles.conversationEndedMessage}>
                      <p>{t('branchCompletedMessage')}</p>
                      <p>{t('moveToNextBranchMessage')}</p>
                    </div>
                  ) : hasConversationEnded() ? (
                    <div className={styles.conversationEndedMessage}>
                      <p>{t('conversationEndedMessage')}</p>
                    </div>
                  ) : null
                }
              </div>
            </div>
          </div>
          <img src={sideBar} alt="sideBar" className={styles.mobileSideBarIcon}  onClick={handleMobileSideBar}/>
        </>
      )}
    </div>
  );
}

export default FlowBuilder;
