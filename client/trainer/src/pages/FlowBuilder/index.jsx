import React from 'react';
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
                            lastUpdated={conversationFlow?.lastUpdated}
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
                                
                                <NavigationSidebar
                                    conversationFlow={conversationFlow}
                                    onNavigate={handleSidebarNavigate}
                                    currentContextStack={contextStack}
                                />
                            </div>
                                <div className={styles.activeColumn}>
                                    <BranchNavigator
                                        value={isCreatingMode ? choiceFormData : junctionToDisplay?.content}
                                        onChange={handleChoiceFormChange}
                                        onSave={handleSaveChoice}
                                        isDisabled={!isCreatingMode}
                                        activeOptionId={activeOptionIdInJunction}
                                        onSelectOption={handleSelectSiblingBranch}
                                    />
                                </div>
                                {isEditingBranch && <div className={styles.divider}><img src={divider} alt="divider" /></div>}
                                <div className={styles.historyColumn}>
                                    {isEditingBranch && (
                                        <BranchEditor
                                            actions={branchToDisplay}
                                            selectedOption={selectedActionOption}
                                            actionOptions={actionOptions}
                                            initialStateMap={initialStateMap}
                                            onAddNewAction={handleAddNewAction}
                                            onSelectOption={handleSelectActionOption}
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

// import React from 'react';
// import { Box, Typography, IconButton, Paper } from '@mui/material';
// import AccountTreeIcon from '@mui/icons-material/AccountTree';
// import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
// import EditIcon from '@mui/icons-material/Edit';
// import { useFlowBuilderState } from './hooks/useFlowBuilderState';

// import { useTranslation } from 'react-i18next';
// import styles from './style.module.scss';
// import SubHeader from '../../components/SubHeader';
// import AddNewFlow from '../../components/AddNewFlow';
// import BranchNavigator from '../../components/BranchNavigator';
// import BranchEditor from '../../components/BranchEditor';
// import NavigationSidebar from '../../components/NavigationSidebar';

// const FlowBuilder = () => {
//   const { 
//     isFlowCreated, showSideBar, 
//     conversationFlow, contextStack, 
//     choiceFormData, branchToDisplay, selectedActionOption,
//     handleSidebarNavigate, handleChoiceFormChange, handleSaveChoice,
//     handleSelectActionOption, handleAddNewAction
//   } = useFlowBuilderState();

//   if (!isFlowCreated) return <div>Loading or create new flow...</div>;

//   return (
//     <Box sx={{ display: 'flex', height: '100vh', backgroundColor: '#ffffff', p: 2 }}>
//       {/* --- סקירת הנתב --- */}
//       <Paper 
//         elevation={3} 
//         sx={{ flex: 1, mr: 1, p: 2, display: 'flex', flexDirection: 'column' }}
//       >
//         <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
//           <AccountTreeIcon color="primary" sx={{ mr: 1 }} />
//           <Typography variant="h6">סקירת הנתב</Typography>
//         </Box>
//         <NavigationSidebar
//           conversationFlow={conversationFlow}
//           onNavigate={handleSidebarNavigate}
//           currentContextStack={contextStack}
//         />
//       </Paper>

//       {/* --- צמתים / שאלות --- */}
//       <Paper 
//         elevation={3} 
//         sx={{ flex: 1, mx: 1, p: 2, display: 'flex', flexDirection: 'column' }}
//       >
//         <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
//           <QuestionAnswerIcon color="secondary" sx={{ mr: 1 }} />
//           <Typography variant="h6">צמתים ושאלות</Typography>
//         </Box>
//         <BranchNavigator
//           value={choiceFormData}
//           onChange={handleChoiceFormChange}
//           onSave={handleSaveChoice}
//         />
//       </Paper>

//       {/* --- עריכת פעולות --- */}
//       <Paper 
//         elevation={3} 
//         sx={{ flex: 1, ml: 1, p: 2, display: 'flex', flexDirection: 'column' }}
//       >
//         <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
//           <EditIcon color="action" sx={{ mr: 1 }} />
//           <Typography variant="h6">עריכת פעולות</Typography>
//         </Box>
//         <BranchEditor
//           actions={branchToDisplay}
//           selectedOption={selectedActionOption}
//           onAddNewAction={handleAddNewAction}
//         />
//       </Paper>
//     </Box>
//   );
// };

// export default FlowBuilder;
