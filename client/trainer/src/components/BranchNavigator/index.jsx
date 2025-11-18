import React from 'react';
import { useTranslation } from 'react-i18next';
import Input from '@commonClient/components/Input';
import Button from '@commonClient/components/Button/Button';
import styles from './style.module.scss';
import plusIcon from '@commonClient/assets/plus.svg';

const BranchNavigator = ({
    value,
    onChange,
    onSave,
    isDisabled = false,
    activeOptionId,
    onSelectOption
}) => {
    const { t } = useTranslation();

    const handleQuestionChange = (name, newQuestionValue) => {
        if (onChange) {
            onChange({ type: 'UPDATE_QUESTION', payload: newQuestionValue });
        }
    };

    const handleAnswerChange = (index, newAnswerValue) => {
        if (onChange) {
            onChange({ type: 'UPDATE_OPTION', payload: { index, value: newAnswerValue } });
        }
    };

    const handleAddAnswer = () => {
        if (onChange) {
            onChange({ type: 'ADD_OPTION' });
        }
    };

    const handleSave = () => {
        if (onSave && !isDisabled) {
            onSave();
        }
    };

    // If no data is provided yet, don't render anything.
    if (!value) return null;

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            <h3 className={styles.sidebarTitle}>{t('flowJoinction')}</h3>
            <Input
                label={t('question')}
                name="question"
                type="text"
                value={value.question || ''}
                onChange={handleQuestionChange}
                disabled={isDisabled}
            />

            <div className={styles.answersContainer}>
                <div className={styles.title}>{t('answers')}</div>
                {value.options?.map((option, index) => {
                    // This logic determines if the current option should be highlighted
                    const isActive = option.id === activeOptionId;

                    // This logic selects the correct className based on the state
                    const activeClassName = isActive
                        ? (isDisabled ? styles.disabledActiveInput : styles.currentOptionInput)
                        : '';

                    return (
                    
                        
                        <div
                            key={option.id || index}
                            className={`${styles.answerRow} ${isActive ? styles.activeOption : ''}`}
                            // When a disabled option is clicked, it triggers navigation
                            onClick={() => {
                                if (isDisabled && onSelectOption) {
                                    onSelectOption(option.id);
                                }
                            }}
                            style={{ cursor: isDisabled ? 'pointer' : 'default' }}
                        >
                            
                            <Input
                                placeholder={t('answerPlaceholder', { number: index + 1 })}
                                name={`answer-${index}`}
                                type="text"
                                value={option.label || ''}
                                onChange={(name, val) => handleAnswerChange(index, val)}
                                disabled={isDisabled}
                                className={activeClassName}
                            />
                        </div>
                    );
                })}

                {!isDisabled && (
                    <>
                        <button onClick={handleAddAnswer} className={styles.addAnswerButton}>
                            <img src={plusIcon} alt={t('addAnswerAlt')} />
                            {t('addAnswer')}
                        </button>
                        <div className={styles.buttonsContainer}>
                            <Button onClick={handleSave}>
                                {t('saveAndContinue')}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default BranchNavigator;
