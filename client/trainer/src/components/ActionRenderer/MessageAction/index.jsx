import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';

const MessageAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null }) => {
    const { t } = useTranslation();
    
    // initialize with existing data - prioritize value prop over initialData
    const [messageStep, setMessageStep] = useState(() => {
        if (value) {
            return {
                content: value.content || ''
            };
        } else if (initialData) {
            return {
                content: initialData.content || ''
            };
        }
        return {
            content: ''
        };
    });

    // update the message content
    const handleContentChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...messageStep,
                content: value
            };
            setMessageStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_CONTENT', payload: value });
            }
        }
    };

    // save the message
    const handleSaveMessage = () => {
        if (onSave && !isDisabled) {
            onSave(messageStep); // Pass the message data to parent - same structure as other actions
            console.log('Message saved:', messageStep);
        }
    };

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            <Input
                label={t('message')}
                name="content"
                type="text"
                value={messageStep.content}
                onChange={handleContentChange}
                disabled={isDisabled}
                placeholder={t('messagePlaceholder')}
            />

            {/* הכפתורים מוצגים רק אם לא במצב disabled */}
            {!isDisabled && (
                <div className={styles.buttonsContainer}>
                    <Button onClick={handleSaveMessage}>
                        {t('saveAndContinue')}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default MessageAction; 