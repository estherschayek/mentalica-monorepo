import React from 'react';
import ChoiceAction from '../ActionRenderer/ChoiceAction';

const BranchNavigator = ({ value, onChange, onSave, isDisabled }) => {
    return (
        <div>
            <ChoiceAction
                value={value}
                onChange={onChange}
                onSave={onSave}
                isDisabled={isDisabled}
            />
        </div>
    );
};

export default BranchNavigator;