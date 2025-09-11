import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../../TextBubble';
import downloadIcon from '../../../../../commonClient/assets/downloadIcon.svg';

const FileAction = ({ fileName, fileUrl, fileSize }) => {
    const handleDownload = () => {
        if (fileUrl) {
            const link = document.createElement('a');
            link.href = fileUrl;
            link.download = fileName || 'download';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <TextBubble senderType="bot">
            <div className={styles.fileContainer}>
                <div className={styles.fileInfo}>
                    <span className={styles.fileName}>📁 {fileName}</span>
                    {fileSize && (
                        <span className={styles.fileSize}>{fileSize}</span>
                    )}
                </div>
                <button 
                    className={styles.downloadButton}
                    onClick={handleDownload}
                    title="הורד קובץ"
                >
                    <img src={downloadIcon} alt="הורדה" className={styles.downloadIcon} />
                </button>
            </div>
        </TextBubble>
    )
}

export default FileAction; 