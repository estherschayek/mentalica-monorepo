import React from 'react';
import ChoiceAction from '../ActionRenderer/ChoiceAction';

const BranchNavigator = ({ value, onChange, onSave, isDisabled, activeOptionId, onSelectOption }) => {
    return (
        <div>
            <ChoiceAction
                value={value}
                onChange={onChange}
                onSave={onSave}
                isDisabled={isDisabled}
                // Pass the new props down
                activeOptionId={activeOptionId}
                onSelectOption={onSelectOption}
            />
        </div>
    );
};

export default BranchNavigator;