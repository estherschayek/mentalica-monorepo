import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../../TextBubble';
import Button from '../../../../../commonClient/components/Button/Button';

const ChoiceAction = ({ action, onResponse}) => {
    const questionText = typeof action.content.question === 'string' 
        ? action.content.question 
        : action.content.question?.text || JSON.stringify(action.content.question);
    
    return (
        <div className={styles.choice}>
            <TextBubble text={questionText} senderType="bot" />
            <div className={styles.buttonsContainer}>
                {action.content.options.map((option, index) => (
                    <Button 
                        key={index}
                        variant="outline"
                        onClick={() => onResponse({ label: option.label, value: option.id })}
                        className={styles.choiceButton}
                    >
                        {option.label}
                    </Button>
                ))}
            </div>
        </div>

    );
}

export default ChoiceAction;