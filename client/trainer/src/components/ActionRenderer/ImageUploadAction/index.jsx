import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import FileUpload from '../../../../../commonClient/components/FileUpload';
import { uploadService } from '../../../../../commonClient/api/uploadApi';
import styles from './style.module.scss';

// TODO: Modify the whole style of this component
// TODO: Handle image upload, remove, and save

const ImageUploadAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null, isReadOnly = false }) => {
    const { t } = useTranslation();
    
    // initialize with existing data - prioritize value prop over initialData
    const [imageStep, setImageStep] = useState(() => {
        if (value) {
            return {
                selectedFile: value.selectedFile || null,
                caption: value.caption || '',
                hasImage: !!value.selectedFile,
                imageUrl: value.imageUrl || null
            };
        } else if (initialData) {
            return {
                selectedFile: initialData.selectedFile || null,
                caption: initialData.caption || '',
                hasImage: !!initialData.selectedFile,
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

    // handle file selection and upload
    const handleFileSelect = async (file) => {
        if (file && !isDisabled) {
            setUploading(true);
            setUploadError(null);
            
            try {
                // Upload to server
                const uploadResult = await uploadService.uploadImage(file);
                
                setImageStep(prev => ({
                    ...prev,
                    selectedFile: file,
                    hasImage: true,
                    imageUrl: uploadResult.imageUrl
                }));
                
                console.log('Image uploaded successfully:', uploadResult);
            } catch (error) {
                console.error('Image upload error:', error);
                setUploadError(error.message);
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

    // save the image upload
    const handleSaveImage = () => {
        if (onSave && !isDisabled && imageStep.hasImage && imageStep.imageUrl) {
            const imageData = {
                selectedFile: imageStep.selectedFile,
                caption: imageStep.caption,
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
        
        return (
            <div className={styles.readOnlyContainer}>
                {(imageStep.imageUrl || imageStep.hasImage) && (
                    <div className={styles.imagePreview}>
                        <img 
                            src={imageStep.imageUrl} 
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

            {/* Caption input - only show when image is selected */}
            {imageStep.hasImage && (
                <Input
                    label={t('caption')}
                    name="caption"
                    type="text"
                    value={imageStep.caption}
                    onChange={handleCaptionChange}
                    disabled={isDisabled}
                    placeholder={t('captionPlaceholder')}
                />
            )}

            {/* Save button - only show when image is uploaded successfully and not disabled */}
            {!isDisabled && imageStep.hasImage && imageStep.imageUrl && !uploading && (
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