import React, { useEffect, useRef } from 'react'; // Import useRef
import NewActionCreator from './NewActionCreator';
import ActionList from './ActionList';
import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';

const BranchEditor = ({
    actions,
    selectedOption,
    actionOptions,
    initialStateMap,
    onAddNewAction,
    onSelectOption,
    isComplete,
    contextTitle,
    willCompleteFlow = false,
    editingActionId,
    onStartEditAction,
    onCancelEditAction,
    onUpdateAction,
    onDeleteAction,
    path
}) => {
    // Create a ref for the scrolling container
    const scrollContainerRef = useRef(null);
    const { t } = useTranslation();
    console.log('🧩 branch actions:', actions);

    console.log("%c🔥 FLOW EDITOR REMOUNT", "color: red; font-size: 20px");
    // This effect runs every time the 'actions' array changes
    useEffect(() => {
        // Automatically scroll to the bottom to show the newest content
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
    }, [actions]);

    return (
        <div className={styles.branchEditorContainer}>
           
            {/* The list of actions comes FIRST in the code */}
            <div ref={scrollContainerRef} className={styles.actionListWrapper}>
                <ActionList
                    actions={Array.isArray(actions) ? actions : Object.values(actions)}
                    editingActionId={editingActionId}
                    onStartEdit={onStartEditAction}
                    onCancelEdit={onCancelEditAction}
                    onUpdateAction={onUpdateAction}
                    onDeleteAction={onDeleteAction}
                    path={path}
                    />
            </div>

            {/* The creator/input area comes SECOND in the code */}
            {!isComplete && (
                <div className={styles.newActionWrapper}>
                    {contextTitle && <h3 className={styles.sidebarTitle}>{t('flowBranch')}</h3>}
                                {/* Display the context title at the top */}
                    <NewActionCreator
                        options={actionOptions}
                        selectedOption={selectedOption}
                        initialStateMap={initialStateMap}
                        onSelectOption={onSelectOption}
                        onAddNewAction={onAddNewAction}
                        willCompleteFlow={willCompleteFlow}
                    />
                </div>
            )}
        </div>
    );
};

export default BranchEditor;