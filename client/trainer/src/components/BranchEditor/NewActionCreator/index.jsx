import React, { useState, useEffect } from 'react'; // Add useEffect
import { useTranslation } from 'react-i18next';
import { v4 as uuid } from 'uuid';
import Input from '@commonClient/components/Input';
import ActionRenderer from '../../ActionRenderer/Index';
import styles from './style.module.scss';

const NewActionCreator = ({ options, selectedOption, initialStateMap, onSelectOption, onAddNewAction, willCompleteFlow = false }) => {
    const { t } = useTranslation();

    // State to hold the data of the form currently being edited
    const [formValue, setFormValue] = useState(null);

    // Safe clone (avoids structuredClone unsupported crash in some browsers)
    const cloneTemplate = (template) => {
        if (!template) return null;
        return JSON.parse(JSON.stringify(template));
    };

    // When the user selects a new action type, initialize its form state
    useEffect(() => {
        if (selectedOption) {
            // clone to avoid reusing shared object (ensures fresh option ids for choices)
            const template = initialStateMap[selectedOption.value];
            setFormValue(cloneTemplate(template));
        } else {
            setFormValue(null);
        }
    }, [selectedOption, initialStateMap]);

    // This function handles changes within the rendered form (e.g., ChoiceAction)
    const handleFormChange = (action) => {
        const { type, payload } = action;
        // This is a simplified reducer to update the local formValue state
        switch (type) {
            case 'UPDATE_QUESTION':
                setFormValue(prev => ({ ...prev, question: payload }));
                break;
            case 'UPDATE_OPTION':
                setFormValue(prev => ({
                    ...prev,
                    options: prev.options.map((opt, i) =>
                        i === payload.index ? { ...opt, label: payload.value } : opt
                    )
                }));
                break;
            case 'ADD_OPTION':
                setFormValue(prev => ({
                    ...prev,
                    options: [...prev.options, { id: uuid() }]
                }));
                break;
            case 'UPDATE_CONTENT':
                // For linkToExistingConversation, payload is the filter object itself
                if (selectedOption?.value === 'linkToExistingConversation') {
                    setFormValue(prev => ({ ...prev, ...payload }));
                } else {
                    setFormValue(prev => ({ ...prev, content: payload }));
                }
                break;
            case 'UPDATE_END_MESSAGE':
                setFormValue(prev => ({ ...prev, endMessage: payload }));
                break;
            case 'UPDATE_RESPONSE':
                setFormValue(prev => ({ ...prev, response: payload }));
                break;
            case 'UPDATE_TEXT':
                setFormValue(prev => ({ ...prev, text: payload }));
                break;
            case 'UPDATE_URL':
                setFormValue(prev => ({ ...prev, url: payload }));
                break;
            case 'UPDATE_CAPTION':
                setFormValue(prev => ({ ...prev, caption: payload }));
                break;
            case 'UPDATE_IMAGE':
                setFormValue(prev => ({ ...prev, ...payload }));
                break;
            case 'UPDATE_FILE':
                setFormValue(prev => ({ ...prev, ...payload }));
                break;
            case 'UPDATE_DESCRIPTION':
                setFormValue(prev => ({ ...prev, description: payload }));
                break;
            default:
                // Handle changes for other form types if needed
                setFormValue(prev => ({ ...prev, ...payload }));
                break;
        }
    };

    const handleSave = (saveData = null) => {
        if (!selectedOption) return;
        
        // Use saveData from onSave callback if provided, otherwise use formValue
        // This is important for actions like linkToExistingConversation that pass complete data via onSave
        const dataToSave = saveData || formValue;
        
        if (!dataToSave) return;
        
        // path = [id של ה-choice action, id של option נבחר]
        const path = [selectedOption?.parentId, selectedOption?.id];
        debugger;
        console.log("📌 dataToSave before add:", dataToSave);
        console.log("📌 selectedOption before add:", selectedOption);
        onAddNewAction(selectedOption, dataToSave, path);

        // reset selection and form so user can add another action cleanly
        onSelectOption && onSelectOption(null);
        setFormValue(null);
    };

    const handleInputChange = (name, value) => {
        const selected = options.find(option => option.label === value);
        onSelectOption(selected);
    };

    return (
        <div>
            <div className={styles.inputSizing}>
                <Input
                    name="optionSelect"
                    placeholder={t('selectAction')}
                    isDropdown={true}
                    options={options.map(opt => opt.label)}
                    onChange={handleInputChange}
                    value={selectedOption?.label || ''}
                    label={t('typeOfAction')}
                />
            </div>
    
            {selectedOption && formValue && (
                <div>
                    <ActionRenderer
                        action={selectedOption.value}
                        onSave={handleSave}
                        value={formValue} // Pass the local form state
                        onChange={handleFormChange} // Pass the local handler
                        willCompleteFlow={willCompleteFlow && selectedOption.value === 'endConversation'}
                    />
                </div>
            )}
        </div>
    );
};

export default NewActionCreator;