import React, { useState } from 'react';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';

const OpenQuestionAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null }) => {
    const { t } = useTranslation();
    // initialize with existing data - prioritize value prop over initialData
    const [questionStep, setQuestionStep] = useState(() => {
        if (value) {
            return {
                question: value.question || ''
            };
        } else if (initialData) {
            return {
                question: initialData.question || ''
            };
        }
        return {
            question: ''
        };
    });

    // update the question
    const handleQuestionChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...questionStep,
                question: value
            };
            setQuestionStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_QUESTION', payload: value });
            }
        }
    };



    // save the question
    const handleSaveQuestion = () => {
        if (onSave && !isDisabled) {
            onSave(questionStep);
            console.log('Open question saved:', questionStep);
        }
    };

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            <Input
                label="השאלה שלך:"
                name="question"
                type="text"
                value={questionStep.question}
                onChange={handleQuestionChange}
                disabled={isDisabled}
            />
            {!isDisabled && (
                <div className={styles.buttonsContainer}>
                    <Button onClick={handleSaveQuestion}>
                        {`שמירה והמשך לפעולה הבאה`}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default OpenQuestionAction; 