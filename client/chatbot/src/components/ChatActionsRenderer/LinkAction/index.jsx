import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../../TextBubble';

const LinkAction = ({ url, text, caption }) => {
    const handleClick = () => {
        if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <TextBubble senderType="bot">
            <a 
                href={url} 
                onClick={handleClick}
                className={styles.link}
                target="_blank"
                rel="noopener noreferrer"
            >
                {text || url}
            </a>
            {caption && <div className={styles.caption}>{caption}</div>}
        </TextBubble>
    )
}

export default LinkAction; 