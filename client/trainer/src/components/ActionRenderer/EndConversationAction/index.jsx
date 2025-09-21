import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';

const EndConversationAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null, willCompleteFlow = false }) => {
    const { t } = useTranslation();
    
    // initialize with existing data - prioritize value prop over initialData
    const [endStep, setEndStep] = useState(() => {
        if (value) {
            return {
                endMessage: value.endMessage || ''
            };
        } else if (initialData) {
            return {
                endMessage: initialData.endMessage || ''
            };
        }
        return {
            endMessage: ''
        };
    });

    // update the end message
    const handleEndMessageChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...endStep,
                endMessage: value
            };
            setEndStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_END_MESSAGE', payload: value });
            }
        }
    };

    // save and end the conversation flow
    const handleEndConversation = () => {
        if (onSave && !isDisabled) {
            // Mark this as the final action that ends the conversation
            const finalData = {
                ...endStep,
                isEndAction: true, // Special flag to indicate this ends the flow
                timestamp: new Date().toISOString()
            };
            
            onSave(finalData); // Pass the end data to parent
            console.log('Conversation ended and saved:', finalData);
            
            // TODO: Trigger full flow save to backend
            // TODO: Show success message
            // TODO: Navigate to flow list or summary
        }
    };

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            <Input
                label={t('endMessage')}
                name="endMessage"
                type="text"
                value={endStep.endMessage}
                onChange={handleEndMessageChange}
                disabled={isDisabled}
                placeholder={t('endMessagePlaceholder')}
            />

            {!isDisabled && (
                <div className={styles.buttonsContainer}>
                    <Button 
                        onClick={handleEndConversation}
                        disabled={!endStep.endMessage.trim()}
                    >
                        {willCompleteFlow ? t('finishFlowAndSave') : t('saveBranchEndAndContinue')}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default EndConversationAction; 