import React, { useEffect, useRef, useState } from 'react'; // Import useRef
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
    path,
    isEditingBranch = false,
    hasFlow = false
}) => {
    // Create a ref for the scrolling container
    const scrollContainerRef = useRef(null);
    const newActionWrapperRef = useRef(null);
    const { t } = useTranslation();
    const [openPanel, setOpenPanel] = useState('list');
    const togglePanel = (key) => {
        setOpenPanel(key);
    };
    console.log('🧩 branch actions:', actions);

    console.log("%c🔥 FLOW EDITOR REMOUNT", "color: red; font-size: 20px");
    // This effect runs every time the 'actions' array changes
    useEffect(() => {
        // Automatically scroll to the bottom to show the newest content
        // BUT NOT when linkToExistingConversation is selected (it needs to stay at top)
        if (scrollContainerRef.current && selectedOption?.value !== 'linkToExistingConversation') {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
    }, [actions, selectedOption]);

    // Scroll newActionWrapper to top when linkToExistingConversation is selected
    useEffect(() => {
        if (selectedOption?.value === 'linkToExistingConversation' && newActionWrapperRef.current) {
            // Scroll the newActionWrapper to top to show the beginning of the form
            // Use setTimeout to ensure the DOM has updated
            setTimeout(() => {
                if (newActionWrapperRef.current) {
                    newActionWrapperRef.current.scrollTop = 0;
                }
            }, 100);
        }
    }, [selectedOption]);

    const showNoSelectionMessage = !isEditingBranch;
    const canAddActions = isEditingBranch;
    const noSelectionMessage = hasFlow
        ? 'הנך צריך לבחור קטע בנתב שברצונך לערוך'
        : 'הנך צריך להוסיף פעולה ראשונה בעריכת צומת ורק לאחר מכן בבחירת קטע בנתב תוכל לערוך קטע';

    useEffect(() => {
        if (!canAddActions && openPanel === 'new') {
            setOpenPanel('list');
        }
    }, [canAddActions, openPanel]);

    return (
        <div className={styles.branchEditorContainer}>
        {/* Fixed title at the top - outside scrollable area */}
        <h3 className={styles.fixedTitle}>
            {contextTitle
                ? `${t('flowBranch')}: ${contextTitle}`
                : t('flowBranch')}
        </h3>
        {showNoSelectionMessage && (
            <p className={styles.emptyState}>{noSelectionMessage}</p>
        )}

            {/* New action accordion */}
            {!isComplete && canAddActions && (
                <div className={styles.panel}>
                    <button
                        type="button"
                        className={styles.panelToggle}
                        onClick={() => togglePanel('new')}
                        aria-expanded={openPanel === 'new'}
                    >
                        {`הוספת פעולה`}
                        <span className={styles.panelChevron}>
                            {openPanel === 'new' ? '▲' : '▼'}
                        </span>
                    </button>
                    <div
                        ref={newActionWrapperRef}
                        className={`${styles.panelContent} ${styles.newActionPanel} ${openPanel === 'new' ? styles.panelContentActive : styles.panelContentCollapsed}`}
                    >
                        <div className={styles.newActionWrapper}>
                            <div className={styles.newActionContent}>
                                <NewActionCreator
                                    options={actionOptions}
                                    selectedOption={selectedOption}
                                    initialStateMap={initialStateMap}
                                    onSelectOption={onSelectOption}
                                    onAddNewAction={onAddNewAction}
                                    willCompleteFlow={willCompleteFlow}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Action list accordion */}
            {!showNoSelectionMessage && (
                <div className={styles.panel}>
                    <button
                        type="button"
                        className={styles.panelToggle}
                        onClick={() => togglePanel('list')}
                        aria-expanded={openPanel === 'list'}
                    >
                        {`רשימת פעולות בקטע `}
                        <span className={styles.panelChevron}>
                            {openPanel === 'list' ? '▲' : '▼'}
                        </span>
                    </button>
                    <div
                        ref={scrollContainerRef}
                        className={`${styles.panelContent} ${openPanel === 'list' ? styles.panelContentActive : styles.panelContentCollapsed}`}
                    >
                        <div className={styles.actionListWrapper}>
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
                    </div>
                </div>
            )}
        </div>
    );
};

export default BranchEditor;