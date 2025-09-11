import React, { useRef } from 'react';
import styles from './style.module.scss';
import uploadIcon from '../../assets/uploadIcon.svg';

const FileUpload = ({ 
    onFileSelect, 
    accept = "image/*", 
    label = null, // Will auto-generate based on type if not provided
    type = "image", //image or file
    disabled = false,
    showPreview = true,
    selectedFile = null,
    onRemove = null,
    className = ""
}) => {
    const fileInputRef = useRef(null);
    
    // Auto-generate label based on type if not provided
    const displayLabel = label || (type === "image" ? "לחץ לבחירת תמונה" : "לחץ לבחירת קובץ");

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file && onFileSelect) {
            // Optional validation based on type
            if (type === "image" && !file.type.startsWith('image/')) {
                alert('נא בחר קובץ תמונה (JPG, PNG, GIF וכו\')');
                return;
            }
            onFileSelect(file);
        }
    };

    const handleClick = (e) => {
        // Don't trigger file dialog if clicking on remove button
        if (e.target.closest('.removeButton')) {
            return;
        }
        
        if (!disabled && fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleRemoveFile = (e) => {
        e.stopPropagation();
        if (onRemove) {
            onRemove();
        }
        // Clear the input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className={`${styles.fileUpload} ${className}`}>
            <div 
                className={`${styles.uploadButton} ${disabled ? styles.disabled : ''}`}
                onClick={handleClick}
            >
                {showPreview && selectedFile ? (
                    // Show preview with file info
                    <div className={styles.filePreview}>
                        {!disabled && onRemove && (
                            <button 
                                className={`${styles.removeButton} removeButton`}
                                onClick={handleRemoveFile}
                                type="button"
                                title="הסר קובץ"
                            >
                                ×
                            </button>
                        )}
                        {type === "image" && selectedFile.type?.startsWith('image/') ? (
                            <img 
                                src={URL.createObjectURL(selectedFile)} 
                                alt={selectedFile.name}
                                className={styles.previewImage}
                            />
                        ) : (
                            <div className={styles.fileIcon}>
                                {type === "image" ? "🖼️" : "📄"}
                            </div>
                        )}
                        <div className={styles.fileInfo}>
                            <span className={styles.fileName}>📁 {selectedFile.name}</span>
                        </div>
                    </div>
                ) : (
                    // Show upload area
                    <>
                        <img src={uploadIcon} alt="העלאת קובץ" className={styles.uploadIcon} />
                        <span className={styles.uploadText}>{displayLabel}</span>
                    </>
                )}
                
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={accept}
                    onChange={handleFileSelect}
                    className={styles.fileInput}
                    disabled={disabled}
                />
            </div>
        </div>
    );
};

export default FileUpload; 