import React from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';
import plusIcon from '../../../../../commonClient/assets/plus.svg';

const ChoiceAction = ({ isDisabled = false, onSave, value, onChange, activeOptionId, onSelectOption }) => {
    const { t } = useTranslation();


    const handleQuestionChange = (name, newQuestionValue) => {
        // Report to parent that the question needs to be updated
        onChange({ type: 'UPDATE_QUESTION', payload: newQuestionValue });
    };

    const handleAnswerChange = (index, newAnswerValue) => {
        // Report to parent that a specific option needs to be updated
        onChange({ type: 'UPDATE_OPTION', payload: { index, value: newAnswerValue } });
    };

    const handleAddAnswer = () => {
        // Report to parent that a new option should be added
        onChange({ type: 'ADD_OPTION' });
    };
    
    // The save function just triggers the onSave prop.
    const handleSave = () => {
        if (onSave && !isDisabled) {
            onSave(); 
        }
    };

    // If no data is provided yet, don't render anything.
    if (!value) return null;

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            <Input
                label={t('question')}
                name="question"
                type="text"
                value={value.question} // Read from props.value
                onChange={handleQuestionChange}
                disabled={isDisabled}
            />

            <div className={styles.answersContainer}>
                <div className={styles.title}>{t('answers')}</div>
                {value.options.map((option, index) => {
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
                                value={option.label} // Read from props.value
                                onChange={(name, val) => handleAnswerChange(index, val)}
                                disabled={isDisabled}
                                className={activeClassName} // Apply the dynamic className here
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
                                {t('saveAndContinueForAnswer', { answerName: t('answerNumbers.1') })}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ChoiceAction;


// import React, { useState } from 'react';
// import { useTranslation } from 'react-i18next';
// import Input from '../../../../../commonClient/components/Input';
// import Button from '../../../../../commonClient/components/Button/Button';
// import styles from './style.module.scss';
// import { v4 as uuid } from 'uuid';
// import plusIcon from '../../../../../commonClient/assets/plus.svg';

// const ChoiceAction = ({ isDisabled = false, onSave, initialData = null, currentPath = null }) => {
//     const { t } = useTranslation();
    
//     // initialize with existing data if in disabled mode
//     const [choiceStep, setChoiceStep] = useState(() => {
//         if (initialData && initialData.options && initialData.options.length > 0) {
//             return {
//                 question: initialData.question || '',
//                 options: initialData.options
//             };
//         }
//         // Default: always start with 2 options (for new choice actions)
//         return {
//             question: initialData?.question || '',
//             options: [
//                 { id: uuid(), label: '', nextActionId: null },
//                 { id: uuid(), label: '', nextActionId: null }
//             ]
//         };
//     });

//     // update the question
//     const handleQuestionChange = (name, value) => {
//         if (!isDisabled) {
//             setChoiceStep(prev => ({
//                 ...prev,
//                 question: value
//             }));
//         }
//     };

//     // update the answer
//     const handleAnswerChange = (index, value) => {
//         if (!isDisabled) {
//             setChoiceStep(prev => ({
//                 ...prev,
//                 options: prev.options.map((option, i) => 
//                     i === index ? { ...option, label: value } : option
//                 )
//             }));
//         }
//     };

//     //add new answer
//     const handleAddAnswer = () => {
//         if (!isDisabled) {
//             setChoiceStep(prev => ({
//                 ...prev,
//                 options: [...prev.options, { id: uuid(), label: '', nextActionId: null }]
//             }));
//         }
//     };

//     //save the answers
//     //TODO: add validation
//     //TODO: allow save only if there is a question and at least one answer
//     const handleSaveAnswers = () => {
//         if (onSave && !isDisabled) {
//             onSave(choiceStep); // Pass the choice data to parent
//             console.log('Choice action saved:', choiceStep);
//         }
//     };

//     return (
//         <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
//             <Input
//                 label={t('question')}
//                 name="question"
//                 type="text"
//                 value={choiceStep.question}
//                 onChange={handleQuestionChange}
//                 disabled={isDisabled}
//             />

//             <div className={styles.answersContainer}>
//                 <div className={styles.title}>{t('answers')}</div>
//                 {choiceStep.options.map((option, index) => {
//                     // Check if this option is the current one based on the path stack
//                     let isCurrentOption = false;
//                     if (currentPath?.isInBranch && currentPath.choiceStack.length > 0) {
//                         const activeBranch = currentPath.choiceStack[currentPath.choiceStack.length - 1];
//                         const thisChoiceActionId = initialData?.id;
                
//                         if (thisChoiceActionId && thisChoiceActionId === activeBranch.actionId) {
//                             // This option is current if this choice is the active one and the index matches
//                             isCurrentOption = activeBranch.optionIndex === index;
//                         } else if (!isDisabled && initialData?.isNewChoice) {
//                             // For a new choice being created, highlight the first option by default
//                             isCurrentOption = index === 0;
//                         }
//                     }

//                     const inputClassName = isCurrentOption 
//                         ? (isDisabled ? styles.disabledActiveInput : styles.currentOptionInput) 
//                         : '';
                    
//                     return (
//                         <div key={option.id} className={styles.answerRow}>
//                             <Input
//                                 placeholder={t('answerPlaceholder', { number: index + 1 })}
//                                 name={`answer-${index}`}
//                                 type="text"
//                                 value={option.label}
//                                 onChange={(name, value) => handleAnswerChange(index, value)}
//                                 disabled={isDisabled}
//                                 className={inputClassName}
//                             />
//                             {/* TODO: add the logic for continue button */}
//                             <Button 
//                                 variant="outline" 
//                                 className={`${styles.continueButton} ${isCurrentOption ? styles.currentOptionButton : ''}`}
//                                 disabled={isDisabled}
//                             >
//                                 {t('continue')}
//                             </Button>
//                         </div>
//                     );
//                 })}
                
//                 {/* The buttons are shown only if the action is not disabled */}
//                 {!isDisabled && (
//                     <>
//                         <button onClick={handleAddAnswer} className={styles.addAnswerButton}>
//                             <img src={plusIcon} alt={t('addAnswerAlt')} />
//                             {t('addAnswer')}
//                         </button>
//                         <div className={styles.buttonsContainer}>
//                             <Button onClick={handleSaveAnswers}>
//                                 {!isDisabled 
//                                     ? (() => {
//                                         const answerNumber = currentPath?.choiceStack && currentPath.choiceStack.length > 0 
//                                             ? currentPath.choiceStack[currentPath.choiceStack.length - 1].optionIndex + 1 
//                                             : 1;
//                                         const answerName = t(`answerNumbers.${answerNumber}`) || `${answerNumber}`;
//                                         return t('saveAndContinueForAnswer', { answerName });
//                                       })()
//                                     : t('saveAndContinue')
//                                 }
//                             </Button>
//                         </div>
//                     </>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default ChoiceAction;