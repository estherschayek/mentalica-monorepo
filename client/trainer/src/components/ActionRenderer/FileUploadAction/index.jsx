import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import FileUpload from '../../../../../commonClient/components/FileUpload';
import { uploadService } from '../../../../../commonClient/api/uploadApi';
import styles from './style.module.scss';

// TODO: Modify the whole style of this component
// TODO: Handle file upload, remove, and save

const FileUploadAction = ({ isDisabled = false, onSave, initialData = null }) => {
    const { t } = useTranslation();
    
    // initialize with existing data if in disabled mode
    const [fileStep, setFileStep] = useState(() => {
        if (initialData) {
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

    // handle file selection and upload
    const handleFileSelect = async (file) => {
        if (file && !isDisabled) {
            setUploading(true);
            setUploadError(null);
            
            try {
                // Upload to server
                const uploadResult = await uploadService.uploadFile(file);
                
                setFileStep(prev => ({
                    ...prev,
                    selectedFile: file,
                    hasFile: true,
                    fileUrl: uploadResult.fileUrl
                }));
                
                console.log('File uploaded successfully:', uploadResult);
            } catch (error) {
                console.error('File upload error:', error);
                setUploadError(error.message);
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
            setFileStep(prev => ({
                ...prev,
                description: value
            }));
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