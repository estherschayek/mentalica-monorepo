import React, { useEffect, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import SubHeader from '../../components/SubHeader';
import { useFlowActions } from '../../actions/useFlowActions';
import AddNewFlow from '../../components/AddNewFlow';
import BranchNavigator from '../../components/BranchNavigator';
import BranchEditor from '../../components/BranchEditor';
import NavigationSidebar from '../../components/NavigationSidebar';
import divider from '../../../../commonClient/assets/dividerPointer.svg';
import sideBar from '../../../../commonClient/assets/sideBar.svg';

// --- INITIAL STATE DEFINITIONS ---
const initialChoiceState = {
    question: '',
    options: [{ id: uuid(), label: '' }, { id: uuid(), label: '' }]
};
const initialMessageState = { content: '' };
const initialEndConversationState = { endMessage: '', isEndAction: true };
const initialStateMap = {
    choice: initialChoiceState,
    message: initialMessageState,
    endConversation: initialEndConversationState,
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
        { label: t('actionTypes.choice'), value: 'choice' },
        { label: t('actionTypes.message'), value: 'message' },
        { label: t('actionTypes.endConversation'), value: 'endConversation' },
    ];

    // -- HANDLER FUNCTIONS --
    const handleFlowCreated = (formData) => {
        setConversationFlow({
            id: formData.id || "",
            name: formData.conversationName,
            description: `${formData.mainTopic}${formData.subTopic ? `, ${formData.subTopic}` : ''}`,
            topic: formData.mainTopic,
            subTopic: formData.subTopic,
            lastUpdated: new Date().toISOString(),
            metadata: {
                specialty: formData.mainTopic,
                subSpecialty: formData.subTopic,
                audience: {
                    gender: formData.gender,
                    ageRange: formData.ageRange
                },
                createdAt: new Date().toISOString()
            },
            actions: []
        });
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

    const handleSaveChoice = () => {
        const newChoiceAction = {
            id: Date.now(), type: 'choice', content: choiceFormData,
            // CORRECTED: Initialize branches for each option
            branches: choiceFormData.options.reduce((acc, option) => {
                acc[option.id] = [];
                return acc;
            }, {})
        };
        const updatedFlow = { ...conversationFlow, actions: [newChoiceAction] };
        setConversationFlow(updatedFlow);
        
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
        setContextStack(prevStack => {
            // Create a shallow copy of the stack to avoid mutation
            const newStack = [...prevStack];
            if (newStack.length > 0) {
                // Update the activeOptionId of the last item (the current context)
                newStack[newStack.length - 1].activeOptionId = selectedOptionId;
            }
            return newStack;
        });
    };

    const handleAddNewAction = (actionData) => {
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
            id: Date.now(), type: selectedActionOption.value, content: actionData,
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
    const isBranchBuildingMode = contextStack.length > 0;
    let currentJunctionData = null;
    let currentBranchActions = [];
    
    // Navigation logic - calculate if we can go prev/next
    const canNavigatePrev = contextStack.length > 1; // Can go up if not at root level
    

    if (isBranchBuildingMode && conversationFlow) {
        const activeContext = contextStack[contextStack.length - 1];
        const foundJunction = findChoiceActionById(conversationFlow.actions, activeContext.choiceActionId);
        if (foundJunction) {
            currentJunctionData = foundJunction;
            currentBranchActions = foundJunction.branches[activeContext.activeOptionId] || [];
        }
    }

    // Determines if the currently viewed branch is considered complete.
    const isCurrentBranchComplete =
        currentBranchActions.length > 0 &&
        currentBranchActions[currentBranchActions.length - 1].type === 'endConversation';

    // Calculate the context title for the current branch
    let branchContextTitle = ''; // Default title is an empty string

    if (isBranchBuildingMode && currentJunctionData) {
        const activeContext = contextStack[contextStack.length - 1];
        const activeOption = currentJunctionData.content.options.find(
            opt => opt.id === activeContext.activeOptionId
        );

        if (activeOption) {
            // Construct the title string using translation with parameter
            branchContextTitle = t('continueForAnswer', { answerText: activeOption.label });
        }
    }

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
                        audience={`${conversationFlow.metadata.audience.gender}, ${conversationFlow.metadata.audience.ageRange}`}
                        lastUpdated={conversationFlow.lastUpdated}
                        isPending={isPending} 
                        error={error} 
                        success={success}
                        // Navigation props
                        onPrev={navigateUp}
                        canNavigatePrev={contextStack.length > 1} // Button is enabled only if not at root
                    />
                    {isFlowComplete ? (
                        <div className={styles.completionMessage}>
                            <h2>🎉 {t('flowCompleted')}</h2>
                            <p>{t('allBranchesComplete')}</p>
                            <div className={styles.completionActions}>
                                <button 
                                    onClick={() => {
                                        setIsFlowComplete(false);
                                        setContextStack([]);
                                        setIsFlowCreated(false);
                                        setConversationFlow(null);
                                    }}
                                    className={styles.newFlowButton}
                                >
                                    {t('createNewFlow') || 'צור נתב חדש'}
                                </button>
                                <button 
                                    onClick={handleSaveFlow}
                                    className={styles.saveCompleteButton}
                                >
                                    {t('saveCompleteFlow') || 'שמור נתב מושלם'}
                                </button>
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
                                    currentPairIndex={0}
                                    onStepClick={() => {}} // Empty function for display only
                                />
                            </div>

                            <div className={styles.contentContainer}>
                                <div className={styles.activeColumn}>
                                    <BranchNavigator
                                        value={isBranchBuildingMode && currentJunctionData ? currentJunctionData.content : choiceFormData}
                                        onChange={handleChoiceFormChange} onSave={handleSaveChoice} isDisabled={isBranchBuildingMode}
                                        // ADD THESE TWO PROPS
                                        activeOptionId={isBranchBuildingMode ? contextStack[contextStack.length - 1].activeOptionId : null}
                                        onSelectOption={handleSelectSiblingBranch}
                                    />
                                </div>
                                {isBranchBuildingMode && <div className={styles.divider}><img src={divider} alt="divider" /></div>}
                                <div className={styles.historyColumn}>
                                    {isBranchBuildingMode && (
                                        <BranchEditor
                                            actions={currentBranchActions} selectedOption={selectedActionOption} actionOptions={actionOptions}
                                            initialStateMap={initialStateMap} onAddNewAction={handleAddNewAction} onSelectOption={handleSelectActionOption}
                                            isComplete={isCurrentBranchComplete}
                                            contextTitle={branchContextTitle}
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