import React, { useEffect, useRef } from 'react'; // Import useRef
import NewActionCreator from './NewActionCreator';
import ActionList from './ActionList';
import styles from './BranchEditor.module.scss'; // Make sure to import the styles

const BranchEditor = ({
    actions,
    selectedOption,
    actionOptions,
    initialStateMap,
    onAddNewAction,
    onSelectOption,
    isComplete,
    contextTitle
}) => {
    // Create a ref for the scrolling container
    const scrollContainerRef = useRef(null);

    // This effect runs every time the 'actions' array changes
    useEffect(() => {
        // Automatically scroll to the bottom to show the newest content
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
    }, [actions]);

    return (
        <div className={styles.branchEditorContainer}>
            {/* Display the context title at the top */}
            {contextTitle && <h3 className={styles.contextTitle}>{contextTitle}</h3>}

            {/* The list of actions comes FIRST in the code */}
            <div ref={scrollContainerRef} className={styles.actionListWrapper}>
                <ActionList
                    actions={actions}
                />
            </div>

            {/* The creator/input area comes SECOND in the code */}
            {!isComplete && (
                <div className={styles.newActionWrapper}>
                    <NewActionCreator
                        options={actionOptions}
                        selectedOption={selectedOption}
                        initialStateMap={initialStateMap}
                        onSelectOption={onSelectOption}
                        addNewAction={onAddNewAction}
                    />
                </div>
            )}
        </div>
    );
};

export default BranchEditor;