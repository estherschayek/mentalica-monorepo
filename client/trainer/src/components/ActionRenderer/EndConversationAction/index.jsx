import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';

const EndConversationAction = ({ isDisabled = false, onSave, initialData = null }) => {
    const { t } = useTranslation();
    
    // initialize with existing data if in disabled mode
    const [endStep, setEndStep] = useState(() => {
        if (initialData) {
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
            setEndStep(prev => ({
                ...prev,
                endMessage: value
            }));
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
                        {t('saveAndEnd')}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default EndConversationAction; 