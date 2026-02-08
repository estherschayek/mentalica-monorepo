import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '@commonClient/components/Input';
import Button from '@commonClient/components/Button/Button';
import FileUpload from '@commonClient/components/FileUpload';
import styles from './style.module.scss';

// TODO: Modify the whole style of this component
// TODO: Handle image upload, remove, and save

const ImageUploadAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null, isReadOnly = false }) => {
    const { t } = useTranslation();
    const resolveImageUrl = (url) => {
        if (!url || typeof url !== 'string') return url;
        if (url.startsWith('data:')) return url;
        if (/^https?:\/\/localhost(:\d+)?/i.test(url)) {
            return url.replace(/^https?:\/\/localhost(:\d+)?/i, window.location.origin);
        }
        if (url.startsWith('/uploads')) {
            return `${window.location.origin}${url}`;
        }
        return url;
    };
    
    // initialize with existing data - prioritize value prop over initialData
    const [imageStep, setImageStep] = useState(() => {
        if (value) {
            return {
                selectedFile: value.selectedFile || null,
                caption: value.caption || '',
                hasImage: !!(value.selectedFile || value.imageUrl),
                imageUrl: value.imageUrl || null
            };
        } else if (initialData) {
            return {
                selectedFile: initialData.selectedFile || null,
                caption: initialData.caption || '',
                hasImage: !!(initialData.selectedFile || initialData.imageUrl),
                imageUrl: initialData.imageUrl || null
            };
        }
        return {
            selectedFile: null,
            caption: '',
            hasImage: false,
            imageUrl: null
        };
    });
    
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState(null);

    // Convert file to base64
    const fileToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    // handle file selection and store as base64 for portability
    const handleFileSelect = async (file) => {
        if (file && !isDisabled) {
            setUploading(true);
            setUploadError(null);
            
            try {
                let imageUrl = null;

                // Prefer base64 so the flow image is portable across domains
                imageUrl = await fileToBase64(file);
                console.log('Image converted to base64');
                
                setImageStep(prev => ({
                    ...prev,
                    selectedFile: file,
                    hasImage: true,
                    imageUrl: imageUrl
                }));
                
                // Notify parent of the change
                if (onChange) {
                    onChange({ 
                        type: 'UPDATE_IMAGE', 
                        payload: { 
                            selectedFile: file, 
                            hasImage: true, 
                            imageUrl: imageUrl 
                        } 
                    });
                }
            } catch (error) {
                console.error('Image processing error:', error);
                setUploadError(error.message || 'שגיאה בעיבוד התמונה');
                // Reset file selection on error
                setImageStep(prev => ({
                    ...prev,
                    selectedFile: null,
                    hasImage: false,
                    imageUrl: null
                }));
            } finally {
                setUploading(false);
            }
        }
    };

    // remove image
    const handleRemoveImage = () => {
        if (!isDisabled) {
            // TODO: Add delete from server functionality if needed
            setImageStep(prev => ({
                ...prev,
                selectedFile: null,
                hasImage: false,
                imageUrl: null
            }));
            
            setUploadError(null);
            console.log('Image removed from form');
        }
    };

    // update caption
    const handleCaptionChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...imageStep,
                caption: value
            };
            setImageStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_CAPTION', payload: value });
            }
        }
    };
    
    // Validate form before save
    const isFormValid = () => {
        return imageStep.hasImage && 
               imageStep.imageUrl && 
               imageStep.caption && 
               imageStep.caption.trim().length > 0;
    };

    // save the image upload
    const handleSaveImage = () => {
        if (onSave && !isDisabled && isFormValid()) {
            const imageData = {
                selectedFile: imageStep.selectedFile,
                caption: imageStep.caption.trim(),
                imageUrl: imageStep.imageUrl,
                hasImage: imageStep.hasImage
            };
            onSave(imageData); // Pass the image data to parent
            console.log('Image data saved:', imageData);
        }
    };

    // Read-only view for ActionList display
    if (isReadOnly) {
        console.log('🔍 ImageUploadAction isReadOnly - imageStep:', imageStep);
        console.log('🔍 value prop:', value);
        
        const resolvedImageUrl = resolveImageUrl(imageStep.imageUrl);
        return (
            <div className={styles.readOnlyContainer}>
                {(resolvedImageUrl || imageStep.hasImage) && (
                    <div className={styles.imagePreview}>
                        <img 
                            src={resolvedImageUrl} 
                            alt={imageStep.caption || t('uploadedImage')} 
                            className={styles.uploadedImage}
                        />
                        {imageStep.caption && (
                            <p className={styles.imageCaption}>{imageStep.caption}</p>
                        )}
                    </div>
                )}
                {!imageStep.imageUrl && !imageStep.hasImage && (
                    <div className={styles.noImageMessage}>
                        {t('noImageUploaded')}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            {/* File Upload Component */}
            <FileUpload
                onFileSelect={handleFileSelect}
                accept="image/*"
                type="image"
                label={uploading ? 'מעלה תמונה...' : t('imageUploadLabel')}
                disabled={isDisabled || uploading}
                showPreview={true}
                selectedFile={imageStep.selectedFile}
                onRemove={handleRemoveImage}
            />
            
            {/* Upload Error Message */}
            {uploadError && (
                <div style={{ color: 'red', fontSize: '14px', marginTop: '8px' }}>
                    {uploadError}
                </div>
            )}

            {/* Caption input - only show when image is selected, required */}
            {imageStep.hasImage && (
                <Input
                    label={t('caption') + ' *'}
                    name="caption"
                    type="text"
                    value={imageStep.caption}
                    onChange={handleCaptionChange}
                    disabled={isDisabled}
                    placeholder={t('captionPlaceholder')}
                    required={true}
                    error={!imageStep.caption || imageStep.caption.trim().length === 0 ? t('captionRequired') || 'כותרת חובה' : null}
                />
            )}

            {/* Save button - only show when image is uploaded successfully, caption is filled, and not disabled */}
            {!isDisabled && isFormValid() && !uploading && (
                <div className={styles.buttonsContainer}>
                    <Button onClick={handleSaveImage}>
                        {t('saveAndContinue')}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default ImageUploadAction; 