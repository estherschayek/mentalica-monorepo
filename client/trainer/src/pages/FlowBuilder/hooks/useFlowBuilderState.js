import { useState, useEffect, useMemo } from 'react';
import { v4 as uuid } from 'uuid';
import { useTranslation } from 'react-i18next';
import { useFlowActions } from '../../../actions/useFlowActions';
import { findChoiceActionById, addActionToBranch, areAllBranchesComplete, computeNextContextAfterEnd, getCurrentPositionDescription, isEntireFlowComplete } from '../utils/flowUtils';
import { getActionTypeLabel } from '../../../i18n/actionTypeLabel';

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
    linkToExistingConversation: initialLinkToExistingConversationState
};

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

    // Handler for creating a new flow
    const handleFlowCreated = async (formData) => {
        console.log("⚡ Creating flow with formData:", formData);
        setChoiceFormData(initialChoiceState);
        setSelectedActionOption(null);
        setContextStack([]);
        setIsFlowComplete(false);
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
            actions: []
        };

        try {
            // Create on server (POST) – server extracts user from JWT cookie
            
            const result = await saveFlowAction(newConversationFlow);
            console.log("🟢 Flow created result:", result);
            const persisted = result?.data || null;
            if (persisted) {
                setConversationFlow(persisted);
                setIsFlowCreated(true);
            } else {
                setConversationFlow(newConversationFlow);
                setIsFlowCreated(true);
            }
        } catch (err) {
            console.error('🔴Failed to create flow on server:', err);
        }
    };

    // Handler for choice form changes
    const handleChoiceFormChange = (action) => {
        console.log("📝 Choice form change action:", action);
        const { type, payload } = action;
        switch (type) {
            case 'UPDATE_QUESTION': setChoiceFormData(prev => ({ ...prev, question: payload })); break;
            case 'UPDATE_OPTION': setChoiceFormData(prev => ({ ...prev, options: prev.options.map((opt, i) => i === payload.index ? { ...opt, label: payload.value } : opt)})); break;
            case 'ADD_OPTION': setChoiceFormData(prev => ({ ...prev, options: [...prev.options, { id: uuid(), label: '' }]})); break;
            default: break;
        }
    };

    // Handler for saving a choice
    const handleSaveChoice = async () => {
        const newChoiceAction = {
            id: uuid(), type: 'choice', content: choiceFormData,
            branches: choiceFormData.options.reduce((acc, option) => {
                acc[option.id] = [];
                return acc;
            }, {})
        };
        const updatedFlow = { ...conversationFlow, actions: [newChoiceAction] };
        setConversationFlow(updatedFlow);

        try {
            await saveFlowAction(updatedFlow);
        } catch (error) {
            console.error('Failed to auto-save flow:', error);
        }

        const firstOptionId = newChoiceAction.content.options[0]?.id;
        if (firstOptionId) {
            setContextStack([{ choiceActionId: newChoiceAction.id, activeOptionId: firstOptionId }]);
        }
    };

    // Handler for selecting an action option
    const handleSelectActionOption = (option) => setSelectedActionOption(option);

    // Handler for sibling branch navigation
    const handleSelectSiblingBranch = (selectedOptionId) => {
        if (isEditingBranch) {
            setContextStack(prevStack => {
                const newStack = [...prevStack];
                if (newStack.length > 0) {
                    newStack[newStack.length - 1].activeOptionId = selectedOptionId;
                }
                return newStack;
            });
        } else if (hasRootChoice) {
            const rootChoiceId = conversationFlow.actions[0].id;
            setContextStack([{ choiceActionId: rootChoiceId, activeOptionId: selectedOptionId }]);
        }
    };

    // Handler for sidebar navigation
    const handleSidebarNavigate = (pathToNavigate) => {
        setContextStack(pathToNavigate);
    };

    // Handler for adding a new action
    const handleAddNewAction = async (actionData) => {
        console.log("⚡ Adding new action:", actionData, "Selected option:", selectedActionOption);
        if (!selectedActionOption || contextStack.length === 0) return;

        const activeContext = contextStack[contextStack.length - 1];
        console.log("📝 Active context for new action:", activeContext);
        const currentChoiceForAdd = findChoiceActionById(conversationFlow.actions, activeContext.choiceActionId);
        const currentBranchForAdd = currentChoiceForAdd ? (currentChoiceForAdd.branches[activeContext.activeOptionId] || []) : [];

        if (selectedActionOption.value === 'endConversation') {
            const lastExistingAction = currentBranchForAdd[currentBranchForAdd.length - 1];
            if (lastExistingAction && lastExistingAction.type === 'endConversation') {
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
            ...(selectedActionOption.value === 'choice' && {
                branches: actionData.options.reduce((acc, option) => {
                    acc[option.id] = [];
                    return acc;
                }, {})
            })
        };

        const updatedActions = addActionToBranch(conversationFlow.actions, contextStack, newAction);
        const updatedFlow = { ...conversationFlow, actions: updatedActions };
        setConversationFlow(updatedFlow);

        try {
            await saveFlowAction(updatedFlow);
            console.log("🟢 Flow auto-saved successfully");
        } catch (error) {
            console.error("🔴 Failed to auto-save flow:", error);
        }

        // Handle post-action logic based on action type
        if (newAction.type === 'choice') {
            const firstOptionId = newAction.content.options[0]?.id;
            if (firstOptionId) {
                setContextStack(prev => [...prev, { choiceActionId: newAction.id, activeOptionId: firstOptionId }]);
            }
        } else if (newAction.type === 'endConversation') {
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

    // Navigation handlers
    const navigateUp = () => {
        if (contextStack.length > 1) {
            setContextStack(prevStack => prevStack.slice(0, -1));
        }
    };

    const navigateToNextJunction = () => {
        // Implementation for next navigation
    };

    // Handler for saving the entire flow
    const handleSaveFlow = async () => await saveFlowAction(conversationFlow);

    // Handler for mobile sidebar toggle
    const handleMobileSideBar = () => {
        setShowSideBar(!showSideBar);
    };

    // Handler for loading an existing flow
    const handleLoadExistingFlow = (existingFlow) => {
        setChoiceFormData(initialChoiceState);
        setSelectedActionOption(null);
        setContextStack([]);
        setShowSideBar(false);

        setConversationFlow(existingFlow);
        setIsFlowCreated(true);
        
        try {
            setIsFlowComplete(existingFlow?.actions ? isEntireFlowComplete(existingFlow.actions) : false);
        } catch (error) {
            setIsFlowComplete(false);
        }
    };

    // Handler for creating a new flow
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
            // if (foundJunction) {
            //     junctionToDisplay = foundJunction;
            //     branchToDisplay = foundJunction.branches[activeContext.activeOptionId] || [];
            //     activeOptionIdInJunction = activeContext.activeOptionId;
            // }
            if (foundJunction) {
                junctionToDisplay = foundJunction;
                const branchesMap = foundJunction.branches && typeof foundJunction.branches === 'object'
                    ? foundJunction.branches
                    : {};
                branchToDisplay = Array.isArray(branchesMap[activeContext.activeOptionId])
                    ? branchesMap[activeContext.activeOptionId]
                    : [];
                activeOptionIdInJunction = activeContext.activeOptionId;
            }
            
        } else if (hasRootChoice) {
            // // If we are not deep in the stack BUT a root choice exists, display the root choice.
            // junctionToDisplay = conversationFlow.actions[0];
            // // By default, let's show the first branch when viewing the root.
            // const firstOptionId = junctionToDisplay.content.options[0]?.id;
            // branchToDisplay = junctionToDisplay.branches[firstOptionId] || [];
            // activeOptionIdInJunction = firstOptionId;
            junctionToDisplay = conversationFlow.actions[0];
            const optionsArray = junctionToDisplay?.content?.options || [];
            const firstOptionId = optionsArray[0]?.id;
            const rootBranchesMap = junctionToDisplay && junctionToDisplay.branches && typeof junctionToDisplay.branches === 'object'
            ? junctionToDisplay.branches
            : {};
            branchToDisplay = Array.isArray(rootBranchesMap[firstOptionId]) ? rootBranchesMap[firstOptionId] : [];
            activeOptionIdInJunction = firstOptionId;

        }

        // Navigation logic - calculate if we can go prev/next
        const canNavigatePrev = contextStack.length > 1; // Can go up if not at root level

        let canNavigateNext = false;
        if (isEditingBranch) {
            const activeContext = contextStack[contextStack.length - 1];
            const parentJunction = findChoiceActionById(conversationFlow.actions, activeContext.choiceActionId);

            if (parentJunction) {
                const parentBranches = parentJunction && parentJunction.branches && typeof parentJunction.branches === 'object'
                ? parentJunction.branches
                : {};
            const currentBranch = Array.isArray(parentBranches[activeContext.activeOptionId])
                ? parentBranches[activeContext.activeOptionId]
                : [];
            const hasNextJunctionInBranch = currentBranch.some(action => action.type === 'choice');
            
                // const currentBranch = parentJunction.branches[activeContext.activeOptionId] || [];
                // // Check for Priority 1: Is there a choice node in the current branch?
                // const hasNextJunctionInBranch = currentBranch.some(action => action.type === 'choice');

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
