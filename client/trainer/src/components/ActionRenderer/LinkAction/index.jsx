import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';

const LinkAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null }) => {
    const { t } = useTranslation();
    
    // initialize with existing data - prioritize value prop over initialData
    const [linkStep, setLinkStep] = useState(() => {
        if (value) {
            return {
                text: value.text || '',
                url: value.url || ''
            };
        } else if (initialData) {
            return {
                text: initialData.text || '',
                url: initialData.url || ''
            };
        }
        return {
            text: '',
            url: ''
        };
    });

    // update the link text
    const handleTextChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...linkStep,
                text: value
            };
            setLinkStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_TEXT', payload: value });
            }
        }
    };

    // update the link URL
    const handleUrlChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...linkStep,
                url: value
            };
            setLinkStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_URL', payload: value });
            }
        }
    };

    // paste from clipboard
    const handlePasteUrl = async () => {
        if (!isDisabled) {
            try {
                const text = await navigator.clipboard.readText();
                setLinkStep(prev => ({
                    ...prev,
                    url: text
                }));
            } catch (err) {
                console.error('Failed to read clipboard contents: ', err);
                // Fallback - show message to user
                alert(t('clipboardError'));
            }
        }
    };

    // validate URL format (basic validation)
    const isValidUrl = (string) => {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    };

    // save the link
    const handleSaveLink = () => {
        if (onSave && !isDisabled) {
            // Basic validation
            if (!linkStep.text.trim()) {
                alert(t('validation.emptyText'));
                return;
            }
            
            if (!linkStep.url.trim()) {
                alert(t('validation.emptyUrl'));
                return;
            }
            
            if (!isValidUrl(linkStep.url)) {
                alert(t('validation.invalidUrl'));
                return;
            }
            
            onSave(linkStep); // Pass the link data to parent - same structure as other actions
            console.log('Link saved:', linkStep);
        }
    };

    // SVG icon for paste button
    const PasteIcon = () => (
        <svg 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
        >
            <path 
                d="M8 5V3C8 2.44772 8.44772 2 9 2H15C15.5523 2 16 2.44772 16 3V5M8 5C7.44772 5 7 5.44772 7 6V19C7 19.5523 7.44772 20 8 20H16C16.5523 20 17 19.5523 17 19V6C17 5.44772 16.5523 5 16 5M8 5H16" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
        </svg>
    );

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            <Input
                label={t('linkText')}
                name="text"
                type="text"
                value={linkStep.text}
                onChange={handleTextChange}
                disabled={isDisabled}
                placeholder={t('linkTextPlaceholder')}
            />

            <div className={styles.urlInputContainer}>
                <Input
                    label={t('linkUrl')}
                    name="url"
                    type="url"
                    value={linkStep.url}
                    onChange={handleUrlChange}
                    disabled={isDisabled}
                    placeholder={t('linkUrlPlaceholder')}
                    className={styles.urlInput}
                />
                <button
                    type="button"
                    onClick={handlePasteUrl}
                    disabled={isDisabled}
                    className={styles.pasteButton}
                    title={t('pasteFromClipboard')}
                >
                    <PasteIcon />
                </button>
            </div>

            {/* הכפתורים מוצגים רק אם לא במצב disabled */}
            {!isDisabled && (
                <div className={styles.buttonsContainer}>
                    <Button onClick={handleSaveLink}>
                        {t('saveAndContinue')}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default LinkAction; 