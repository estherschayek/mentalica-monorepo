import React, { useState } from 'react';
import styles from './style.module.scss';
import Input from '../Input'; // Assuming your custom Input component is correct
import Button from '../Button/Button';

const RuleRow = ({ rule, onUpdate, onDelete, onSave }) => {
    const [isSaved, setIsSaved] = useState(false);
    
    // check if all fields are filled
    const isFilled = rule.trigger?.trim() &&
                     rule.instruction?.trim() &&
                     rule.redirect?.trim();

    // handler for the input change
    const handleInputChange = (name, value) => {
        // calls the parent's update function with the rule's unique ID
        onUpdate(rule.id, name, value);
        // Reset saved state when user edits
        if (isSaved) {
            setIsSaved(false);
        }
    };

    const handleSave = () => {
        if (onSave) {
            onSave(rule.id);
        }
        setIsSaved(true);
    };

    return (
        <tr className={styles.ruleRow}>
            <td>
                <Input
                    type="text"
                    value={rule.trigger}
                    name="trigger"
                    onChange={handleInputChange}
                />
            </td>
            <td>
                <Input
                    type="text"
                    value={rule.instruction}
                    name="instruction"
                    onChange={handleInputChange}
                />
            </td>
            <td>
                <Input
                    type="text"
                    value={rule.redirect}
                    name="redirect"
                    onChange={handleInputChange}
                />
            </td>
            <td>
                {/* Conditional rendering based on whether all fields are filled and if saved */}
                {isFilled && !isSaved ? (
                    <Button variant="primary" onClick={handleSave}>
                        Save
                    </Button>
                ) : (
                    <Button variant="outline" onClick={() => onDelete(rule.id)}>
                        Delete
                    </Button>
                )}
            </td>
        </tr>
    );
};

export default RuleRow;