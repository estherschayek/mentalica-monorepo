import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';

const ChatGPTAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null }) => {
    const { t } = useTranslation();
    
    // initialize with existing data - prioritize value prop over initialData
    const [chatGPTStep, setChatGPTStep] = useState(() => {
        if (value) {
            return {
                question: value.question || '',
                response: value.response || '',
                hasResponse: !!value.response
            };
        } else if (initialData) {
            return {
                question: initialData.question || '',
                response: initialData.response || '',
                hasResponse: !!initialData.response
            };
        }
        return {
            question: '',
            response: '',
            hasResponse: false
        };
    });

    // update the question
    const handleQuestionChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...chatGPTStep,
                question: value
            };
            setChatGPTStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_QUESTION', payload: value });
            }
        }
    };

    // simulate sending to ChatGPT
    const handleSendToChatGPT = () => {
        if (!isDisabled && chatGPTStep.question.trim()) {
            // TODO: Replace with actual ChatGPT API call
            const mockResponse = `זוהי תשובה לדוגמה של ChatGPT לשאלה: "${chatGPTStep.question}". במציאות כאן תהיה קריאה ל-API של OpenAI.`;
            
            setChatGPTStep(prev => ({
                ...prev,
                response: mockResponse,
                hasResponse: true
            }));
            
            console.log('TODO: Send to ChatGPT API:', chatGPTStep.question);
        }
    };

    // edit the response manually
    const handleResponseEdit = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...chatGPTStep,
                response: value
            };
            setChatGPTStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_RESPONSE', payload: value });
            }
        }
    };

    // send again to ChatGPT
    const handleSendAgain = () => {
        if (!isDisabled) {
            // TODO: Send again to ChatGPT API with the same question
            handleSendToChatGPT();
            console.log('TODO: Send again to ChatGPT API');
        }
    };

    // save the ChatGPT interaction
    const handleSaveChatGPT = () => {
        if (onSave && !isDisabled && chatGPTStep.hasResponse) {
            onSave(chatGPTStep); // Pass the ChatGPT data to parent
            console.log('ChatGPT interaction saved:', chatGPTStep);
        }
    };

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            <Input
                label={t('question')}
                name="question"
                type="text"
                value={chatGPTStep.question}
                onChange={handleQuestionChange}
                disabled={isDisabled}
                placeholder={t('questionPlaceholder')}
            />

            {/* כפתור שליחה */}
            {!isDisabled && !chatGPTStep.hasResponse && (
                <div className={styles.sendContainer}>
                    <Button 
                        onClick={handleSendToChatGPT}
                        disabled={!chatGPTStep.question.trim()}
                    >
                        {t('sendToChatGPT')}
                    </Button>
                </div>
            )}

            {/* בועה עם התשובה */}
            {chatGPTStep.hasResponse && (
                <div className={styles.responseContainer}>
                    <div className={styles.responseLabel}>{t('responseLabel')}</div>
                    <div className={styles.responseBubble}>
                        {isDisabled ? (
                            <div className={styles.responseText}>
                                {chatGPTStep.response}
                            </div>
                        ) : (
                            <textarea
                                className={styles.responseTextarea}
                                value={chatGPTStep.response}
                                onChange={(e) => handleResponseEdit('response', e.target.value)}
                                placeholder={t('responsePlaceholder')}
                                rows={4}
                            />
                        )}
                    </div>
                </div>
            )}

            {/* כפתורי פעולה */}
            {!isDisabled && chatGPTStep.hasResponse && (
                <div className={styles.actionsContainer}>
                    <div className={styles.buttonGroup}>
                        <Button 
                            variant="outline" 
                            onClick={handleSendAgain}
                        >
                            {t('sendAgain')}
                        </Button>
                        <Button onClick={handleSaveChatGPT}>
                            {t('saveAndContinue')}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatGPTAction; 