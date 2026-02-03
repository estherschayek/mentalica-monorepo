import React from 'react';
import styles from './ChatInterface.module.scss';

/**
 * Avatar Component
 * 
 * Supports:
 * - Static avatar images
 * - Animated avatars (Lottie, etc.)
 * - Avatar states (talking, thinking, idle)
 * - Custom avatar configurations
 */
const Avatar = ({ state, className }) => {
  if (!state) return null;

  const { type, animation, image, expression } = state;

  return (
    <div className={`${styles.avatar} ${className || ''}`}>
      {type === 'image' && image && (
        <img src={image} alt="Avatar" className={styles.avatarImage} />
      )}
      {type === 'animation' && animation && (
        <div className={styles.avatarAnimation}>
          {/* Lottie or other animation library can be integrated here */}
          <div>Animation: {animation}</div>
        </div>
      )}
      {expression && (
        <div className={styles.avatarExpression}>{expression}</div>
      )}
    </div>
  );
};

export default Avatar;

