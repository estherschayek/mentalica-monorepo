import React from 'react';
import styles from './style.module.scss';

const ProgressStatus = ({ 
    steps = [], 
    currentStep = 0,
    className = '' 
}) => {
    // חישוב האחוז התקדמות
    const progressPercentage = steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0;
    
    return (
        <div className={`${styles.progressContainer} ${className}`}>
            <div 
                className={styles.progressLine}
                style={{ '--progress-width': `${progressPercentage}%` }}
            >
                {steps.map((step, index) => (
                    <div key={index} className={styles.stepContainer}>
                        <div 
                            className={`${styles.stepCircle} ${
                                index < currentStep 
                                    ? styles.completed 
                                    : index === currentStep 
                                        ? styles.active 
                                        : styles.pending
                            }`}
                        >
                        </div>
                        <div className={styles.stepLabel}>
                            {step.label}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProgressStatus; 