import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../../TextBubble';

const ImageAction = ({ image, caption }) => {
    return (
        <TextBubble senderType="bot">
            <div className={styles.imageContainer}>
                <img src={image} alt={caption || "תמונה"} className={styles.image} />
                {caption && (
                    <div className={styles.imageCaption}>{caption}</div>
                )}
            </div>
        </TextBubble>
    )
}

export default ImageAction;