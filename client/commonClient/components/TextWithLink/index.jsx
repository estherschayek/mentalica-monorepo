import React from 'react';
import styles from './style.module.scss';

const TextWithLink = ({ text, linkText, onClick }) => {
  return (
    <div className={styles.container}>
      <p>
        {text}{' '}
        <button 
          onClick={onClick}
          className={styles.linkButton}
          type="button"
        >
          {linkText}
        </button>
      </p>
    </div>
  );
};

export default TextWithLink; 