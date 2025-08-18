import React from 'react';
import styles from './style.module.scss';
import Button from '../Button/Button';
    
const ActionBar = ({ onAddRule }) => {
    return (
        <div className={styles.actionBar}>
            <Button variant="primary" onClick={onAddRule}>Add New Rule</Button>
        </div>
    );
};

export default ActionBar;