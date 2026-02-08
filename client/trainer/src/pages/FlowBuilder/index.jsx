import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import SubHeader from '../../components/SubHeader';
import AddNewFlow from '../../components/AddNewFlow';
import BranchNavigator from '../../components/BranchNavigator';
import BranchEditor from '../../components/BranchEditor';
import NavigationSidebar from '../../components/NavigationSidebar';
import Button from '@commonClient/components/Button/Button';
import divider from '@commonClient/assets/dividerPointer.svg';
import sideBar from '@commonClient/assets/sideBar.svg';
import { useFlowBuilderState } from './hooks/useFlowBuilderState';

const FlowBuilder = () => {
    const { t } = useTranslation();
    const [activeAccordion, setActiveAccordion] = useState('sidebar');
    const toggleAccordion = (key) => {
        setActiveAccordion((prev) => (prev === key ? null : key));
    };
    const {
        // State
        isFlowCreated,
        isFlowComplete,
        showSideBar,
        actionOptions,
        isPending,
        error,
        success,
        clearMessages,
        conversationFlow,
        contextStack,
        choiceFormData,
        selectedActionOption,
        initialStateMap,
        editingActionId,

        // Derived state
        isCreatingMode,
        isEditingBranch,
        hasRootChoice,
        junctionToDisplay,
        branchToDisplay,
        activeOptionIdInJunction,
        canNavigatePrev,
        canNavigateNext,
        isCurrentBranchComplete,
        branchContextTitle,
        willCompleteFlow,

        // Handlers
        handleFlowCreated,
        handleChoiceFormChange,
        handleSaveChoice,
        handleSelectActionOption,
        handleSelectSiblingBranch,
        handleSidebarNavigate,
        handleAddNewAction,
        handleUpdateAction,
        handleDeleteAction,
        handleStartEditingAction,
        handleCancelEditingAction,
        handleUpdateChoice,
        handleDeleteChoice,
        handleStartEditingChoice,
        handleCancelEditingChoice,
        handleDeleteOption,
        editingChoiceId,
        navigateUp,
        navigateToNextJunction,
        handleSaveFlow,
        handleMobileSideBar,
        handleCreateNewFlow,
        handleLoadExistingFlow
    } = useFlowBuilderState();

    // -- RENDER --
    return (
        <div className={styles.container}>
            <h2>{t('flowBuilder')}</h2>
            {/* If there is no active conversation, show the creation form */}
            {!isFlowCreated ? (
                <AddNewFlow 
                    onFlowCreated={handleFlowCreated} 
                    onFlowSelected={handleLoadExistingFlow} 
                />
            ) : (
                <>
                        <SubHeader
                            conversationName={conversationFlow?.name}
                            lastUpdated={conversationFlow?.updatedAt}
                            description={conversationFlow?.description}
                            topic={conversationFlow?.topic}
                            subTopic={conversationFlow?.subTopic}
                            audience={conversationFlow?.audience}
                            onSave={handleSaveFlow}
                            isPending={isPending}
                            error={error}
                            success={success}
                            // Navigation props
                            onNext={navigateToNextJunction}
                            onPrev={navigateUp}
                            canNavigatePrev={canNavigatePrev}
                            canNavigateNext={canNavigateNext}
                        />

                    {isFlowComplete ? (
                        <div className={styles.completionMessage}>
                            <h2>{t('flowCompleted')}</h2>
                            <p>{t('allBranchesComplete')}</p>
                            <div className={styles.completionActions}>
                                <Button
                                    variant="outline"
                                    onClick={handleCreateNewFlow}
                                >
                                    {t('createNewFlow')}
                                </Button>
                                <Button
                                    onClick={handleSaveFlow}
                                >
                                    {t('saveCompleteFlow')}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.mainLayout}>
                            {/* Overlay backdrop for mobile sidebar */}
                            {showSideBar && <div className={styles.overlay} onClick={handleMobileSideBar} />}

                            {/* Navigation Sidebar - display only */}
                            {/* <div className={`${styles.sidebar} ${showSideBar ? styles.sidebarOpen : ''}`}>
                                
                                <NavigationSidebar
                                    conversationFlow={conversationFlow}
                                    onNavigate={handleSidebarNavigate}
                                    currentContextStack={contextStack}
                                />
                            </div> */}

                            <div className={styles.contentContainer}>
                                <div className={`${styles.sidebar} ${showSideBar ? styles.sidebarOpen : ''}`}>
                                    <button
                                        type="button"
                                        className={styles.accordionToggle}
                                        onClick={() => toggleAccordion('sidebar')}
                                        aria-expanded={activeAccordion === 'sidebar'}
                                    >
                                        <span>{t('flowOverview')}</span>
                                        <span className={styles.accordionChevron}>{activeAccordion === 'sidebar' ? '▾' : '▸'}</span>
                                    </button>
                                    <div className={`${styles.accordionContent} ${activeAccordion !== 'sidebar' ? styles.accordionCollapsed : ''}`}>
                                        <NavigationSidebar
                                            conversationFlow={conversationFlow}
                                            onNavigate={handleSidebarNavigate}
                                            currentContextStack={contextStack}
                                        />
                                    </div>
                                </div>
                                <div className={styles.activeColumn}>
                                    <button
                                        type="button"
                                        className={styles.accordionToggle}
                                        onClick={() => toggleAccordion('navigator')}
                                        aria-expanded={activeAccordion === 'navigator'}
                                    >
                                        <span>{t('flowJoinction')}: "{junctionToDisplay?.content.question}"</span>
                                        <span className={styles.accordionChevron}>{activeAccordion === 'navigator' ? '▾' : '▸'}</span>
                                    </button>
                                    <div className={`${styles.accordionContent} ${activeAccordion !== 'navigator' ? styles.accordionCollapsed : ''}`}>
                                        <BranchNavigator
                                            value={isCreatingMode ? choiceFormData : junctionToDisplay?.content}
                                            onChange={handleChoiceFormChange}
                                            onSave={handleSaveChoice}
                                            isDisabled={!isCreatingMode}
                                            activeOptionId={activeOptionIdInJunction}
                                            onSelectOption={handleSelectSiblingBranch}
                                            choiceActionId={junctionToDisplay?.id}
                                            isEditingChoice={editingChoiceId}
                                            onStartEditChoice={handleStartEditingChoice}
                                            onCancelEditChoice={handleCancelEditingChoice}
                                            onUpdateChoice={handleUpdateChoice}
                                            onDeleteChoice={handleDeleteChoice}
                                            onDeleteOption={handleDeleteOption}
                                        />
                                    </div>
                                </div>
                                {isEditingBranch && <div className={styles.divider}><img src={divider} alt="divider" /></div>}
                                <div className={styles.historyColumn}>
                                    {isEditingBranch && (
                                        <>
                                            <button
                                                type="button"
                                                className={styles.accordionToggle}
                                                onClick={() => toggleAccordion('branch')}
                                                aria-expanded={activeAccordion === 'branch'}
                                            >
                                                <span>{t('flowBranch')}{branchContextTitle ? `: ${branchContextTitle}` : ''}</span>
                                                <span className={styles.accordionChevron}>{activeAccordion === 'branch' ? '▾' : '▸'}</span>
                                            </button>
                                            <div className={`${styles.accordionContent} ${activeAccordion !== 'branch' ? styles.accordionCollapsed : ''}`}>
                                                <BranchEditor
                                                    actions={branchToDisplay || {}}
                                                    selectedOption={selectedActionOption || []}
                                                    actionOptions={actionOptions || []}
                                                    initialStateMap={initialStateMap || {}}
                                                    onAddNewAction={(selectedOption, formValue, pathFromChild) => {
                                                        const fixedPath = [contextStack.at(-1).choiceActionId, activeOptionIdInJunction];
                                                    
                                                        return handleAddNewAction(
                                                            selectedOption,
                                                            formValue,
                                                            fixedPath
                                                        );
                                                    }}
                                                    onSelectOption={handleSelectActionOption}
                                                    isComplete={isCurrentBranchComplete}
                                                    contextTitle={branchContextTitle}
                                                    editingActionId={editingActionId}
                                                    onStartEditAction={handleStartEditingAction}
                                                    onCancelEditAction={handleCancelEditingAction}
                                                    onUpdateAction={handleUpdateAction}
                                                    onDeleteAction={handleDeleteAction}
                                                    path={contextStack.length > 0 ? [contextStack.at(-1).choiceActionId, activeOptionIdInJunction] : []}
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    
                </>
            )}
        </div>
    );
};

export default FlowBuilder;

