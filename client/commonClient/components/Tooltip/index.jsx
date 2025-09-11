import React from 'react';
import styles from './style.module.scss';
import questionIcon from '../../assets/question.svg';

const Tooltip = ({ 
    children, // התוכן שיוצג בטולטיפ
    content,  // תוכן הטולטיפ
    showIcon = true, // האם להציג את אייקון סימן השאלה
    position = 'top', // מיקום הטולטיפ (top, bottom, left, right)
    className = '' // קלאס נוסף לסטיילינג
}) => {
    return (
        <div className={`${styles.tooltipWrapper} ${className}`}>
            {children || (showIcon && (
                <img 
                    src={questionIcon} 
                    alt="מידע נוסף"
                    className={styles.questionIcon}
                />
            ))}
            <div className={`${styles.tooltipContent} ${styles[position]}`}>
                {content}
            </div>
        </div>
    );
};

export default Tooltip; 