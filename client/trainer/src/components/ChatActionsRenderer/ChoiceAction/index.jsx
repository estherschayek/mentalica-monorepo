import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../../TextBubble';

const ChoiceAction = ({ action, onResponse}) => {
    const questionText = typeof action.content.question === 'string' 
        ? action.content.question 
        : action.content.question?.text || JSON.stringify(action.content.question);
    
    return (
        <div className={styles.choice}>
            <TextBubble text={questionText} senderType="bot" />
            {action.content.options.map((option, index) => (
                <button key={index}
                    onClick={() => onResponse({ label: option.label, value: option.id })}>
                    {option.label}
                </button>
            ))}
        </div>

    );
}

export default ChoiceAction;