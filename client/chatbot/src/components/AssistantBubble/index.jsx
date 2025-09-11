import React from 'react';
import styles from './style.module.scss';
import taliImage from '../../../commonClient/assets/tali.png';

const AssistantBubble = ({ 
    message, 
    profileImage = taliImage, // Use Tali's image as default
    className = '',
    includesBubble = true
}) => {
    return (
        <div className={`${styles.assistantBubble} ${className}`}>
                        {/* Profile Circle */}
                        <div className={styles.profileCircle}>
                {profileImage ? (
                    <img 
                        src={profileImage} 
                        alt="Assistant" 
                        className={styles.profileImage}
                    />
                ) : (
                    <div className={styles.defaultProfile}>
                        {/* Default avatar or placeholder */}
                        <div className={styles.avatarPlaceholder}></div>
                    </div>
                )}
            </div>
                {/* Dynamic Speech Bubble */}
            {includesBubble && (
                <div className={styles.bubbleContainer}>
                <svg 
                    className={styles.speechBubbleSvg} 
                    viewBox="0 0 227 67" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                >
                    <path 
                        d="M210.5 61L226 66.5L210.5 49V19.2725C210.5 10.5253 203.475 3.39941 194.729 3.27416L17.2291 0.732397C8.30385 0.60459 1 7.8046 1 16.7308V45C1 53.8366 8.16345 61 17 61H210.5Z" 
                        fill="white" 
                        stroke="#5BDCB7"
                        strokeWidth="2"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                <div className={styles.bubbleText}>
                    {message}
                </div>
            </div>
            )}
        </div>
    );
};

export default AssistantBubble; 