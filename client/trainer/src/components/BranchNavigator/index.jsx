import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuid } from 'uuid';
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
    onSelectOption,
    choiceActionId,
    isEditingChoice,
    onStartEditChoice,
    onCancelEditChoice,
    onUpdateChoice,
    onDeleteChoice,
    onDeleteOption
}) => {
    const { t } = useTranslation();
    const [editingContent, setEditingContent] = useState(null);

    // Initialize editing content when entering edit mode
    useEffect(() => {
        if (isEditingChoice && value) {
            setEditingContent(JSON.parse(JSON.stringify(value)));
        } else if (!isEditingChoice) {
            setEditingContent(null);
        }
    }, [isEditingChoice, value]);

    const handleQuestionChange = (name, newQuestionValue) => {
        if (isEditingChoice && editingContent) {
            setEditingContent({ ...editingContent, question: newQuestionValue });
        } else if (onChange) {
            onChange({ type: 'UPDATE_QUESTION', payload: newQuestionValue });
        }
    };

    const handleAnswerChange = (index, newAnswerValue) => {
        if (isEditingChoice && editingContent) {
            setEditingContent({
                ...editingContent,
                options: editingContent.options.map((opt, idx) =>
                    idx === index ? { ...opt, label: newAnswerValue } : opt
                )
            });
        } else if (onChange) {
            onChange({ type: 'UPDATE_OPTION', payload: { index, value: newAnswerValue } });
        }
    };

    const handleAddAnswer = () => {
        if (isEditingChoice && editingContent) {
            setEditingContent({
                ...editingContent,
                options: [...(editingContent.options || []), { id: uuid(), label: '' }]
            });
        } else if (onChange) {
            onChange({ type: 'ADD_OPTION' });
        }
    };

    const handleSave = () => {
        if (isEditingChoice && editingContent && choiceActionId && onUpdateChoice) {
            onUpdateChoice(choiceActionId, editingContent);
        } else if (onSave && !isDisabled) {
            onSave();
        }
    };

    const handleStartEdit = () => {
        if (choiceActionId && onStartEditChoice) {
            onStartEditChoice(choiceActionId);
        }
    };

    const handleCancelEdit = () => {
        if (onCancelEditChoice) {
            onCancelEditChoice();
        }
    };

    const handleDelete = () => {
        if (choiceActionId && onDeleteChoice) {
            onDeleteChoice(choiceActionId);
        }
    };

    const handleDeleteOption = (optionId) => {
        if (choiceActionId && optionId && onDeleteOption) {
            onDeleteOption(choiceActionId, optionId);
        }
    };

    // If no data is provided yet, don't render anything.
    if (!value) return null;

    const isEditing = isEditingChoice === choiceActionId;
    const displayValue = isEditing && editingContent ? editingContent : value;
    const canEdit = !isDisabled || isEditing;

    return (
        <div className={`${styles.formContainer} ${isDisabled && !isEditing ? styles.disabled : ''}`}>
            <div className={styles.headerRow}>
                <h3 className={styles.sidebarTitle}>{t('flowJoinction')}: "{value.question}"</h3>
                {!isEditing && isDisabled && choiceActionId && (
                    <div className={styles.actionButtons}>
                        <button 
                            className={styles.editButton}
                            onClick={handleStartEdit}
                            title={t('editJunction') || 'Edit Junction'}
                        >
                            ✏️
                        </button>
                        <button 
                            className={styles.deleteButton}
                            onClick={handleDelete}
                            title={t('deleteJunction') || 'Delete Junction'}
                        >
                            🗑️
                        </button>
                    </div>
                )}
                {isEditing && (
                    <div className={styles.actionButtons}>
                        <button 
                            className={styles.saveButton}
                            onClick={handleSave}
                            title={t('saveJunction') || 'Save'}
                        >
                            ✓
                        </button>
                        <button 
                            className={styles.cancelButton}
                            onClick={handleCancelEdit}
                            title={t('cancelEdit') || 'Cancel'}
                        >
                            ✕
                        </button>
                    </div>
                )}
            </div>
            <Input
                label={t('question')}
                name="question"
                type="text"
                value={displayValue.question || ''}
                onChange={handleQuestionChange}
                disabled={!canEdit}
            />

            <div className={styles.answersContainer}>
                <div className={styles.title}>{t('answers')}</div>
                <div className={styles.optionsList}>
                    {displayValue.options?.map((option, index) => {
                        const isActive = option.id === activeOptionId;
                        const activeClassName = isActive
                            ? (isDisabled && !isEditing ? styles.disabledActiveInput : styles.currentOptionInput)
                            : '';
                        // Allow deleting options if there's more than one option (can delete when editing or when viewing)
                        const canDeleteOption = displayValue.options && displayValue.options.length > 1;

                        return (
                            <div
                                key={option.id || index}
                                className={`${styles.answerRow} ${isActive ? styles.activeOption : ''}`}
                                onClick={() => {
                                    if (isDisabled && !isEditing && onSelectOption) {
                                        onSelectOption(option.id);
                                    }
                                }}
                                style={{ cursor: isDisabled && !isEditing ? 'pointer' : 'default' }}
                            >
                                <Input
                                    placeholder={t('answerPlaceholder', { number: index + 1 })}
                                    name={`answer-${index}`}
                                    type="text"
                                    value={option.label || ''}
                                    onChange={(name, val) => handleAnswerChange(index, val)}
                                    disabled={!canEdit}
                                    className={activeClassName}
                                />
                                {canDeleteOption && (
                                    <button
                                        className={styles.deleteOptionButton}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteOption(option.id);
                                        }}
                                        title={t('deleteOption') || 'Delete Option'}
                                    >
                                        🗑️
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {canEdit && (
                    <>
                        <button onClick={handleAddAnswer} className={styles.addAnswerButton}>
                            <img src={plusIcon} alt={t('addAnswerAlt')} />
                            {t('addAnswer')}
                        </button>
                        {!isEditing && (
                            <div className={styles.buttonsContainer}>
                                <Button onClick={handleSave}>
                                    {t('saveAndContinue')}
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default BranchNavigator;
