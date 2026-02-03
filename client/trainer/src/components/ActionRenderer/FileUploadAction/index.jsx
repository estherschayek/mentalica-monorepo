import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '@commonClient/components/Input';
import Button from '@commonClient/components/Button/Button';
import FileUpload from '@commonClient/components/FileUpload';
import { uploadService } from '@commonClient/api/uploadApi';
import styles from './style.module.scss';

// TODO: Modify the whole style of this component
// TODO: Handle file upload, remove, and save

const FileUploadAction = ({ isDisabled = false, onSave, value = null, onChange, initialData = null, isReadOnly = false }) => {
    const { t } = useTranslation();
    
    // initialize with existing data - prioritize value prop over initialData
    const [fileStep, setFileStep] = useState(() => {
        if (value) {
            return {
                selectedFile: value.selectedFile || null,
                description: value.description || '',
                hasFile: !!value.selectedFile,
                fileUrl: value.fileUrl || null
            };
        } else if (initialData) {
            return {
                selectedFile: initialData.selectedFile || null,
                description: initialData.description || '',
                hasFile: !!initialData.selectedFile,
                fileUrl: initialData.fileUrl || null
            };
        }
        return {
            selectedFile: null,
            description: '',
            hasFile: false,
            fileUrl: null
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

    // handle file selection and upload
    const handleFileSelect = async (file) => {
        if (file && !isDisabled) {
            setUploading(true);
            setUploadError(null);
            
            try {
                let fileUrl = null;
                
                // Try to upload to server first
                try {
                    const uploadResult = await uploadService.uploadFile(file);
                    fileUrl = uploadResult.fileUrl;
                    console.log('File uploaded to server successfully:', uploadResult);
                } catch (serverError) {
                    console.warn('Server upload failed, using base64 fallback:', serverError);
                    // Fallback to base64 if server upload fails
                    fileUrl = await fileToBase64(file);
                    console.log('File converted to base64');
                }
                
                setFileStep(prev => ({
                    ...prev,
                    selectedFile: file,
                    hasFile: true,
                    fileUrl: fileUrl
                }));
                
                // Notify parent of the change
                if (onChange) {
                    onChange({ 
                        type: 'UPDATE_FILE', 
                        payload: { 
                            selectedFile: file, 
                            hasFile: true, 
                            fileUrl: fileUrl 
                        } 
                    });
                }
            } catch (error) {
                console.error('File processing error:', error);
                setUploadError(error.message || 'שגיאה בעיבוד הקובץ');
                // Reset file selection on error
                setFileStep(prev => ({
                    ...prev,
                    selectedFile: null,
                    hasFile: false,
                    fileUrl: null
                }));
            } finally {
                setUploading(false);
            }
        }
    };

    // remove file
    const handleRemoveFile = () => {
        if (!isDisabled) {
            // TODO: Add delete from server functionality if needed
            setFileStep(prev => ({
                ...prev,
                selectedFile: null,
                hasFile: false,
                fileUrl: null
            }));
            
            setUploadError(null);
            console.log('File removed from form');
        }
    };

    // update description
    const handleDescriptionChange = (name, value) => {
        if (!isDisabled) {
            const newStep = {
                ...fileStep,
                description: value
            };
            setFileStep(newStep);
            
            // Notify parent component of changes
            if (onChange) {
                onChange({ type: 'UPDATE_DESCRIPTION', payload: value });
            }
        }
    };

    // save the file upload
    const handleSaveFile = () => {
        if (onSave && !isDisabled && fileStep.hasFile && fileStep.fileUrl) {
            const fileData = {
                selectedFile: fileStep.selectedFile,
                description: fileStep.description,
                fileUrl: fileStep.fileUrl,
                hasFile: fileStep.hasFile
            };
            onSave(fileData); // Pass the file data to parent
            console.log('File data saved:', fileData);
        }
    };

    // Read-only view for ActionList display
    if (isReadOnly) {
        console.log('🔍 FileUploadAction isReadOnly - fileStep:', fileStep);
        console.log('🔍 value prop:', value);
        
        return (
            <div className={styles.readOnlyContainer}>
                {(fileStep.fileUrl || fileStep.hasFile) && fileStep.selectedFile && (
                    <div className={styles.filePreview}>
                        <div className={styles.fileInfo}>
                            <span className={styles.fileName}>{fileStep.selectedFile.name}</span>
                            <span className={styles.fileSize}>
                                ({(fileStep.selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                        </div>
                        {fileStep.description && (
                            <p className={styles.fileDescription}>{fileStep.description}</p>
                        )}
                        <a 
                            href={fileStep.fileUrl} 
                            download={fileStep.selectedFile.name}
                            className={styles.downloadLink}
                        >
                            {t('downloadFile')}
                        </a>
                    </div>
                )}
                {!fileStep.fileUrl && !fileStep.hasFile && (
                    <div className={styles.noFileMessage}>
                        {t('noFileUploaded')}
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
                type="file"
                accept="*"
                label={uploading ? 'מעלה קובץ...' : t('fileUploadLabel')}
                disabled={isDisabled || uploading}
                showPreview={true}
                selectedFile={fileStep.selectedFile}
                onRemove={handleRemoveFile}
            />
            
            {/* Upload Error Message */}
            {uploadError && (
                <div style={{ color: 'red', fontSize: '14px', marginTop: '8px' }}>
                    {uploadError}
                </div>
            )}

            {/* Description input - only show when file is selected */}
            {fileStep.hasFile && (
                <Input
                    label={t('fileDescription')}
                    name="description"
                    type="text"
                    value={fileStep.description}
                    onChange={handleDescriptionChange}
                    disabled={isDisabled}
                    placeholder={t('fileDescriptionPlaceholder')}
                />
            )}

            {/* Save button - only show when file is uploaded successfully and not disabled */}
            {!isDisabled && fileStep.hasFile && fileStep.fileUrl && !uploading && (
                <div className={styles.buttonsContainer}>
                    <Button onClick={handleSaveFile}>
                        {t('saveAndContinue')}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default FileUploadAction; 