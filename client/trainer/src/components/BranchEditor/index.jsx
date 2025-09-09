import React from 'react';
import NewActionCreator from './NewActionCreator';
import ActionList from './ActionList';

const BranchEditor = ({
    actions,
    selectedOption,
    actionOptions,
    initialStateMap,
    onAddNewAction,
    onSelectOption
}) => {
    return (
        <div>
            <NewActionCreator
                options={actionOptions}
                selectedOption={selectedOption}
                initialStateMap={initialStateMap}
                onSelectOption={onSelectOption}
                addNewAction={onAddNewAction}
            />
            <hr />
            <ActionList
                actions={actions}
            />
        </div>
    );
};

export default BranchEditor;