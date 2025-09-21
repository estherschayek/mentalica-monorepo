import React, { useEffect, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import SubHeader from '../../components/SubHeader';
import { useFlowActions } from '../../actions/useFlowActions';
import useAuthStore from '../../stores/authStore';
import AddNewFlow from '../../components/AddNewFlow';
import BranchNavigator from '../../components/BranchNavigator';
import BranchEditor from '../../components/BranchEditor';
import NavigationSidebar from '../../components/NavigationSidebar';
import Button from '../../../../commonClient/components/Button/Button';
import divider from '../../../../commonClient/assets/dividerPointer.svg';
import sideBar from '../../../../commonClient/assets/sideBar.svg';
import { getActionTypeLabel } from '../../i18n/actionTypeLabel';

// --- INITIAL STATE DEFINITIONS ---
const initialChoiceState = {
    question: '',
    options: [{ id: uuid(), label: '' }, { id: uuid(), label: '' }]
};
const initialMessageState = { content: '' };
const initialEndConversationState = { endMessage: '', isEndAction: true };
const initialOpenQuestionState = { question: '' };
const initialChatGPTState = { 
    question: '', 
    response: '', 
    hasResponse: false 
};
const initialUploadImageState = { 
    selectedFile: null, 
    caption: '', 
    hasImage: false, 
    imageUrl: null 
};
const initialUploadFileState = { 
    selectedFile: null, 
    description: '', 
    hasFile: false, 
    fileUrl: null 
};
const initialLinkState = { 
    text: '', 
    url: '' 
};
const initialLinkToExistingConversationState = { 
    conversationId: '', 
    title: '', 
    description: '' 
};

const initialStateMap = {
    choice: initialChoiceState,
    message: initialMessageState,
    endConversation: initialEndConversationState,
    openQuestion: initialOpenQuestionState,
    chatGPT: initialChatGPTState,
    uploadImage: initialUploadImageState,
    uploadFile: initialUploadFileState,
    link: initialLinkState,
    linkToExistingConversation: initialLinkToExistingConversationState,
};

// --- RECURSIVE HELPER FUNCTIONS ---
const findChoiceActionById = (actions, actionId) => {
    for (const action of actions) {
        if (action.id === actionId) return action;
        if (action.type === 'choice' && action.branches) {
            for (const branchKey in action.branches) {
                const found = findChoiceActionById(action.branches[branchKey], actionId);
                if (found) return found;
            }
        }
    }
    return null;
};

const addActionToBranch = (actions, stack, newAction) => {
    if (stack.length === 0) return actions;
    const [currentLevel, ...restOfStack] = stack;
    return actions.map(action => {
        if (action.id === currentLevel.choiceActionId) {
            if (restOfStack.length === 0) {
                const activeBranch = action.branches[currentLevel.activeOptionId] || [];
                // Prevent duplicate endConversation consecutively
                const lastAction = activeBranch[activeBranch.length - 1];
                if (newAction.type === 'endConversation' && lastAction?.type === 'endConversation') {
                    return action;
                }
                return { ...action, branches: { ...action.branches, [currentLevel.activeOptionId]: [...activeBranch, newAction] } };
            } else {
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
    const { saveFlowAction, isPending, error, success, clearMessages } = useFlowActions();
    const { user } = useAuthStore(); // Get current authenticated user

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
            const timer = setTimeout(() => clearMessages(), 3000);
            return () => clearTimeout(timer);
        }
    }, [success, clearMessages]);

    // Reset form data when component mounts or when isFlowCreated becomes false
    useEffect(() => {
        if (!isFlowCreated) {
            setChoiceFormData(initialChoiceState);
            setSelectedActionOption(null);
            setContextStack([]);
        }
    }, [isFlowCreated]);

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
    const handleFlowCreated = (formData) => {
        // Debug: Log user object to understand its structure
        console.log('🔍 Current user object:', user);
        
        // Reset all form states before creating new flow
        setChoiceFormData(initialChoiceState);
        setSelectedActionOption(null);
        setContextStack([]);
        setIsFlowComplete(false);
        
        // Ensure we have a valid user before creating flow
        // MongoDB uses _id, but we also support id for compatibility
        // TEMPORARY FIX: Server doesn't return _id in /auth/me response (line 387-405 in authController.js)
        // Generate a valid ObjectId from email if no _id is available
        let userId = user?._id || user?.id;
        
        if (!userId && user?.email) {
            // Create a deterministic 24-character hex string from email (valid ObjectId format)
            // This is a temporary workaround until server returns proper _id
            const emailHash = user.email.toLowerCase().split('').reduce((hash, char) => {
                return ((hash << 5) - hash + char.charCodeAt(0)) & 0xffffffff;
            }, 0);
            
            // Convert to positive number and pad to create 24-char hex ObjectId
            const positiveHash = Math.abs(emailHash);
            userId = positiveHash.toString(16).padStart(24, '0').substring(0, 24);
            
            console.warn('⚠️ TEMPORARY: Generated ObjectId from email:', userId);
            console.warn('📝 TO FIX: Add _id to user object in authController.js getCurrentUser function (line ~387)');
        }
        
        if (!userId) {
            console.error('❌ Cannot create flow: User not authenticated', { user });
            return;
        }
        
        // Log the ID we're using for debugging
        console.log('🔍 Using userId for flow creation:', userId, 'from field:', user?._id ? '_id' : user?.id ? 'id' : 'generated from email (TEMPORARY)');

        const newConversationFlow = {
            id: formData.id || uuid(), // Generate UUID if not provided
            name: formData.conversationName || t('newFlow'),
            description: formData.description || `${formData.mainTopic || t('mentalHealth')}${formData.subTopic ? `, ${formData.subTopic}` : ''}`,
            audience: `${formData.gender || t('generalAudience')}, ${formData.ageRange || t('allAges')}`, // Required as String per flowModel.js
            topic: formData.mainTopic || t('mentalHealth'),
            subTopic: formData.subTopic || t('recovery'),
            lastUpdated: new Date().toISOString(),
            metadata: {
                createdBy: userId, // Add the current user's ID (verified above)
                specialty: formData.mainTopic || t('mentalHealth'),
                subSpecialty: formData.subTopic || t('recovery'),
                audience: {
                    gender: formData.gender || t('generalAudience'),
                    ageRange: formData.ageRange || t('allAges')
                },
                createdAt: new Date().toISOString()
            },
            actions: [],
            createdBy: userId // Required field at top level per flowModel.js schema
        };
        
        console.log('✅ Created conversation flow with all required fields:', {
            id: newConversationFlow.id,
            name: newConversationFlow.name,
            description: newConversationFlow.description,
            audience: newConversationFlow.audience,
            topic: newConversationFlow.topic,
            subTopic: newConversationFlow.subTopic,
            createdBy: newConversationFlow.createdBy,
            userId: userId
        });
        
        setConversationFlow(newConversationFlow);
        setIsFlowCreated(true);
    };

    const handleChoiceFormChange = (action) => {
        const { type, payload } = action;
        switch (type) {
            case 'UPDATE_QUESTION': setChoiceFormData(prev => ({ ...prev, question: payload })); break;
            case 'UPDATE_OPTION': setChoiceFormData(prev => ({ ...prev, options: prev.options.map((opt, i) => i === payload.index ? { ...opt, label: payload.value } : opt)})); break;
            case 'ADD_OPTION': setChoiceFormData(prev => ({ ...prev, options: [...prev.options, { id: uuid(), label: '' }]})); break;
            default: break;
        }
    };

    const handleSaveChoice = async () => {
        const newChoiceAction = {
            id: uuid(), type: 'choice', content: choiceFormData,
            // CORRECTED: Initialize branches for each option
            branches: choiceFormData.options.reduce((acc, option) => {
                acc[option.id] = [];
                return acc;
            }, {})
        };
        const updatedFlow = { ...conversationFlow, actions: [newChoiceAction] };
        setConversationFlow(updatedFlow);
        
        // Save to server immediately after saving choice
        try {
            console.log('💾 Auto-saving flow after saving choice');
            await saveFlowAction(updatedFlow);
            console.log('✅ Flow auto-saved successfully');
        } catch (error) {
            console.error('❌ Failed to auto-save flow after saving choice:', error);
            // Continue execution - don't block UI even if save fails
        }
        
        // Print the updated flow tree
        console.log('🌳 === FLOW TREE AFTER SAVING CHOICE ===');
        printFlowTree(updatedFlow.actions);
        console.log('🔗 Context Stack:', contextStack);
        console.log('📍 Current Position:', getCurrentPositionDescription());
        console.log('=====================================\n');
        
        const firstOptionId = newChoiceAction.content.options[0]?.id;
        if (firstOptionId) {
            setContextStack([{ choiceActionId: newChoiceAction.id, activeOptionId: firstOptionId }]);
        }
    };
    
    const handleSelectActionOption = (option) => setSelectedActionOption(option);

    // Add this handler function for sibling branch navigation
    const handleSelectSiblingBranch = (selectedOptionId) => {
        if (isEditingBranch) {
            // If we are editing a branch, update the active option in the context stack
        setContextStack(prevStack => {
            // Create a shallow copy of the stack to avoid mutation
            const newStack = [...prevStack];
            if (newStack.length > 0) {
                // Update the activeOptionId of the last item (the current context)
                newStack[newStack.length - 1].activeOptionId = selectedOptionId;
            }
            return newStack;
        });
        } else if (hasRootChoice) {
            // If we are viewing the root choice, navigate to that option's branch
            const rootChoiceId = conversationFlow.actions[0].id;
            setContextStack([{ choiceActionId: rootChoiceId, activeOptionId: selectedOptionId }]);
        }
    };

    // Handler for sidebar navigation
    const handleSidebarNavigate = (pathToNavigate) => {
        setContextStack(pathToNavigate);
    };

    const handleAddNewAction = async (actionData) => {
        if (!selectedActionOption || contextStack.length === 0) return;

        // Guard: avoid adding duplicate endConversation to the same branch
        const activeContext = contextStack[contextStack.length - 1];
        const currentChoiceForAdd = findChoiceActionById(conversationFlow.actions, activeContext.choiceActionId);
        const currentBranchForAdd = currentChoiceForAdd ? (currentChoiceForAdd.branches[activeContext.activeOptionId] || []) : [];
        if (selectedActionOption.value === 'endConversation') {
            const lastExistingAction = currentBranchForAdd[currentBranchForAdd.length - 1];
            if (lastExistingAction && lastExistingAction.type === 'endConversation') {
                // Already ended: move to next relevant context instead of duplicating
                const { stack: nextStack, flowComplete } = computeNextContextAfterEnd(conversationFlow.actions, contextStack);
                if (flowComplete) {
                    setIsFlowComplete(true);
                    setContextStack([]);
                } else {
                    setContextStack(nextStack);
                }
                setSelectedActionOption(null);
                return;
            }
        }
        const newAction = {
            id: uuid(), type: selectedActionOption.value, content: actionData,
            // CORRECTED: Initialize branches if the new action is a choice
            ...(selectedActionOption.value === 'choice' && {
                branches: actionData.options.reduce((acc, option) => {
                    acc[option.id] = [];
                    return acc;
                }, {})
            })
        };
        
        // Update the conversation flow with the new action
        const updatedActions = addActionToBranch(conversationFlow.actions, contextStack, newAction);
        const updatedFlow = { ...conversationFlow, actions: updatedActions };
        setConversationFlow(updatedFlow);
        
        // Save to server immediately after adding action
        try {
            console.log('💾 Auto-saving flow after adding action:', newAction.type);
            await saveFlowAction(updatedFlow);
            console.log('✅ Flow auto-saved successfully');
        } catch (error) {
            console.error('❌ Failed to auto-save flow after adding action:', error);
            // Continue execution - don't block UI even if save fails
        }
        
        // Print the updated flow tree
        console.log(`🌳 === FLOW TREE AFTER ADDING ${newAction.type.toUpperCase()} ===`);
        printFlowTree(updatedFlow.actions);
        console.log('🔗 Context Stack:', contextStack);
        console.log('📍 Current Position:', getCurrentPositionDescription());
        console.log('=====================================\n');
        
        // Handle post-action logic based on action type
        if (newAction.type === 'choice') {
            // For choice actions: dive deeper (push to contextStack)
            const firstOptionId = newAction.content.options[0]?.id;
            if (firstOptionId) {
                setContextStack(prev => [...prev, { choiceActionId: newAction.id, activeOptionId: firstOptionId }]);
            }
        } else if (newAction.type === 'endConversation') {
            // For end conversation: deterministically compute next context
            const { stack: nextStack, flowComplete } = computeNextContextAfterEnd(updatedFlow.actions, contextStack);
            if (flowComplete) {
                setIsFlowComplete(true);
                setContextStack([]);
            } else {
                setContextStack(nextStack);
            }
        }
        
        setSelectedActionOption(null);
    };

    // Function to print the entire flow tree structure
    const printFlowTree = (actions, level = 0, parentPath = 'ROOT') => {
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
                console.log(`${indent}🔚 [${actionPath}] END: "${action.content.endMessage || t('endOfConversation')}"`);  
            } else {
                console.log(`${indent}❓ [${actionPath}] ${action.type}: ${JSON.stringify(action.content)}`);
            }
        });
    };

    // Function to describe current position in the flow
    const getCurrentPositionDescription = () => {
        if (contextStack.length === 0) return t('rootNotInBranchMode');
        
        let description = '';
        contextStack.forEach((context, index) => {
            const choice = findChoiceActionById(conversationFlow?.actions || [], context.choiceActionId);
            if (choice) {
                const option = choice.content.options.find(opt => opt.id === context.activeOptionId);
                description += `${t('level')} ${index + 1}: "${choice.content.question}" → "${option?.label || t('unknown')}"`;
                if (index < contextStack.length - 1) description += ' → ';
            }
        });
        return description || t('unknown');
    };

    const handleSaveFlow = async () => await saveFlowAction(conversationFlow);

    // Simple handler for mobile sidebar toggle (display only)
    const handleMobileSideBar = () => {
        setShowSideBar(!showSideBar);
    };

    // Helper function to get current branch actions
    const getCurrentBranchActions = () => {
        if (contextStack.length === 0) return conversationFlow?.actions || [];
        
        const currentContext = contextStack[contextStack.length - 1];
        const currentChoice = findChoiceActionById(conversationFlow.actions, currentContext.choiceActionId);
        
        return currentChoice?.branches[currentContext.activeOptionId] || [];
    };

    // Add this handler function for navigating up in hierarchy
    const navigateUp = () => {
        // We only navigate up if we are not at the root level
        if (contextStack.length > 1) {
            setContextStack(prevStack => prevStack.slice(0, -1)); // Creates a new array without the last item
        }
    };

    // Navigation to next junction with clear priority system
    const navigateToNextJunction = () => {
        if (contextStack.length === 0) return;

        // --- Priority 1: Search for a child junction in the current branch ---
        const activeContext = contextStack[contextStack.length - 1];
        const parentJunction = findChoiceActionById(conversationFlow.actions, activeContext.choiceActionId);
        const currentBranch = parentJunction?.branches[activeContext.activeOptionId] || [];
        
        const nextJunctionInBranch = currentBranch.find(action => action.type === 'choice');

        if (nextJunctionInBranch) {
            // Found a deeper junction, let's dive in
            const firstOptionId = nextJunctionInBranch.content.options[0]?.id;
            if (firstOptionId) {
                setContextStack(prev => [...prev, { choiceActionId: nextJunctionInBranch.id, activeOptionId: firstOptionId }]);
                return; // Navigation complete
            }
        }

        // --- Priority 2: If no child found, try to move to the next sibling branch ---
        const currentOptionIndex = parentJunction.content.options.findIndex(opt => opt.id === activeContext.activeOptionId);
        const nextOptionIndex = currentOptionIndex + 1;

        if (nextOptionIndex < parentJunction.content.options.length) {
            const nextOptionId = parentJunction.content.options[nextOptionIndex].id;
            // Move to the next sibling branch
            setContextStack(prev => {
                const newStack = [...prev];
                newStack[newStack.length - 1].activeOptionId = nextOptionId;
                return newStack;
            });
        }
        // If no child and no sibling, the "Next" button should be disabled, so nothing happens.
    };


    // Check if all branches of a choice (recursively) end with endConversation
    const areAllBranchesComplete = (choiceAction, allActions) => {
        if (!choiceAction || !choiceAction.branches) return false;
        for (const option of choiceAction.content.options) {
            const branchActions = choiceAction.branches[option.id] || [];
            if (branchActions.length === 0) return false;
            const last = branchActions[branchActions.length - 1];
            if (!last) return false;
            if (last.type === 'choice') {
                const nested = findChoiceActionById(allActions, last.id);
                if (!areAllBranchesComplete(nested, allActions)) return false;
            } else if (last.type !== 'endConversation') {
                return false;
            }
        }
        return true;
    };

    // Deterministic compute of the next context after adding endConversation
    const computeNextContextAfterEnd = (actions, stack) => {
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

            // No more siblings at this level
            // If all branches are complete for this choice → go up and continue
            if (areAllBranchesComplete(currentChoice, actions)) {
                newStack = newStack.slice(0, -1);
                continue;
            }

            // Find first unfinished branch and move to it
            const unfinishedIndex = options.findIndex(opt => {
                const branch = currentChoice.branches?.[opt.id] || [];
                const last = branch[branch.length - 1];
                return !last || last.type !== 'endConversation';
            });
            if (unfinishedIndex !== -1) {
                const targetId = options[unfinishedIndex].id;
                const updatedContext = { ...currentContext, activeOptionId: targetId };
                const resultStack = [...newStack.slice(0, -1), updatedContext];
                return { stack: resultStack, flowComplete: false };
            }

            // Fallback: go up
            newStack = newStack.slice(0, -1);
        }
        // If we reached here, the stack is empty → flow complete
        return { stack: [], flowComplete: true };
    };
    
    // -- DERIVED STATE & SELECTORS --

    // 1. Does a root choice action already exist in our data?
    const hasRootChoice = conversationFlow?.actions?.length > 0 && conversationFlow.actions[0].type === 'choice';

    // 2. Are we in the initial creation mode? (Only if no root choice exists yet)
    const isCreatingMode = !hasRootChoice;

    // 3. Are we actively editing a branch? (Only if the stack is not empty)
    const isEditingBranch = contextStack.length > 0;

    // 4. Now, let's find the data to display based on the state
    let junctionToDisplay = null;
    let branchToDisplay = [];
    let activeOptionIdInJunction = null;

    if (isEditingBranch) {
        // If we are deep in the stack, use the existing logic
        const activeContext = contextStack[contextStack.length - 1];
        const foundJunction = findChoiceActionById(conversationFlow.actions, activeContext.choiceActionId);
        if (foundJunction) {
            junctionToDisplay = foundJunction;
            branchToDisplay = foundJunction.branches[activeContext.activeOptionId] || [];
            activeOptionIdInJunction = activeContext.activeOptionId;
        }
    } else if (hasRootChoice) {
        // If we are not deep in the stack BUT a root choice exists, display the root choice.
        junctionToDisplay = conversationFlow.actions[0];
        // By default, let's show the first branch when viewing the root.
        const firstOptionId = junctionToDisplay.content.options[0]?.id;
        branchToDisplay = junctionToDisplay.branches[firstOptionId] || [];
        activeOptionIdInJunction = firstOptionId;
    }
    
    // Navigation logic - calculate if we can go prev/next
    const canNavigatePrev = contextStack.length > 1; // Can go up if not at root level
    
    // Calculate if we can navigate to next junction (clean architect's logic)
    let canNavigateNext = false;
    if (isEditingBranch) {
        const activeContext = contextStack[contextStack.length - 1];
        const parentJunction = findChoiceActionById(conversationFlow.actions, activeContext.choiceActionId);
        
        if (parentJunction) {
            const currentBranch = parentJunction.branches[activeContext.activeOptionId] || [];
            // Check for Priority 1: Is there a choice node in the current branch?
            const hasNextJunctionInBranch = currentBranch.some(action => action.type === 'choice');

            // Check for Priority 2: Is there a next sibling option?
            const currentOptionIndex = parentJunction.content.options.findIndex(opt => opt.id === activeContext.activeOptionId);
            const hasNextSibling = currentOptionIndex + 1 < parentJunction.content.options.length;

            canNavigateNext = hasNextJunctionInBranch || hasNextSibling;
        }
    }
    


    // Determines if the currently viewed branch is considered complete.
    const isCurrentBranchComplete =
        branchToDisplay.length > 0 &&
        branchToDisplay[branchToDisplay.length - 1].type === 'endConversation';

    // Calculate the context title for the current branch
    let branchContextTitle = ''; // Default title is an empty string

    if (junctionToDisplay) {
        if (isEditingBranch) {
            // When editing a branch, show "Continue for answer: X"
        const activeContext = contextStack[contextStack.length - 1];
            const activeOption = junctionToDisplay.content.options.find(
            opt => opt.id === activeContext.activeOptionId
        );

        if (activeOption) {
            // Construct the title string using translation with parameter
            branchContextTitle = t('continueForAnswer', { answerText: activeOption.label });
            }
        } else {
            // When viewing the root choice, show "Main conversation flow"
            branchContextTitle = t('mainConversationFlow');
        }
    }

    // Calculate if adding endConversation will complete the entire flow
    const willCompleteFlow = conversationFlow && contextStack.length > 0 ? 
        (() => {
            // Simulate adding endConversation to current branch and check if flow will be complete
            const { flowComplete } = computeNextContextAfterEnd(conversationFlow.actions, contextStack);
            return flowComplete;
        })() : false;

    // -- RENDER --
    return (
        <div className={styles.container}>
            {!isFlowCreated ? ( <AddNewFlow onFlowCreated={handleFlowCreated} /> ) : (
                <>
                    <SubHeader
                        onSave={handleSaveFlow} 
                        conversationName={conversationFlow.name} 
                        description={conversationFlow.description}
                        topic={conversationFlow.topic} 
                        subTopic={conversationFlow.subTopic} 
                        audience={conversationFlow.audience}
                        lastUpdated={conversationFlow.lastUpdated}
                        isPending={isPending} 
                        error={error} 
                        success={success}
                        // Navigation props
                        onNext={navigateToNextJunction}
                        onPrev={navigateUp}
                        canNavigatePrev={contextStack.length > 1} // Button is enabled only if not at root
                        canNavigateNext={canNavigateNext} // Button is enabled when in branch building mode
                    />
                    {isFlowComplete ? (
                        <div className={styles.completionMessage}>
                            <h2>{t('flowCompleted')}</h2>
                            <div className={styles.completionActions}>
                                <Button 
                                    onClick={handleSaveFlow}
                                >
                                    {t('saveCompleteFlow') || 'שמור נתב מושלם'}
                                </Button>
                                <Button 
                                    variant="outline"
                                    onClick={() => {
                                        setIsFlowComplete(false);
                                        setContextStack([]);
                                        setIsFlowCreated(false);
                                        setConversationFlow(null);
                                        setChoiceFormData(initialChoiceState); // Reset form data
                                        setSelectedActionOption(null); // Reset selected action
                                    }}
                                >
                                    {t('createNewFlow')}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.mainLayout}>
                            {/* Overlay backdrop for mobile sidebar */}
                            {showSideBar && <div className={styles.overlay} onClick={handleMobileSideBar} />}
                            
                            {/* Navigation Sidebar - display only */}
                            <div className={`${styles.sidebar} ${showSideBar ? styles.sidebarOpen : ''}`}>
                                <NavigationSidebar 
                                    conversationFlow={conversationFlow}
                                    onNavigate={handleSidebarNavigate}
                                    currentContextStack={contextStack}
                                />
                            </div>

                            <div className={styles.contentContainer}>
                                <div className={styles.activeColumn}>
                                    <BranchNavigator
                                        // The value is either the creation form data or the saved junction's content
                                        value={isCreatingMode ? choiceFormData : junctionToDisplay?.content}
                                        // The navigator is disabled if we are not in creation mode
                                        isDisabled={!isCreatingMode}
                                        onChange={handleChoiceFormChange}
                                        onSave={handleSaveChoice}
                                        // Pass the active option ID for highlighting
                                        activeOptionId={activeOptionIdInJunction}
                                        onSelectOption={handleSelectSiblingBranch}
                                    />
                                </div>
                                {/* The divider should appear if a branch is being shown */}
                                {(isEditingBranch || hasRootChoice) && <div className={styles.divider}><img src={divider} alt="divider" /></div>}
                                <div className={styles.historyColumn}>
                                    {/* The branch editor should appear if we are editing a branch OR viewing the root choice */}
                                    {(isEditingBranch || hasRootChoice) && (
                                        <BranchEditor
                                            actions={branchToDisplay}
                                            selectedOption={selectedActionOption}
                                            actionOptions={actionOptions}
                                            initialStateMap={initialStateMap}
                                            onAddNewAction={handleAddNewAction}
                                            onSelectOption={handleSelectActionOption}
                                            isComplete={isCurrentBranchComplete}
                                            contextTitle={branchContextTitle}
                                            willCompleteFlow={willCompleteFlow}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    <img src={sideBar} alt="sideBar" className={styles.mobileSideBarIcon} onClick={handleMobileSideBar}/>
                </>
            )}
        </div>
    );
};

export default FlowBuilder;