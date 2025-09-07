import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import Button from '../../../../commonClient/components/Button/Button';
    
const ActionBar = ({ onAddRule }) => {
    const { t } = useTranslation();
    // TODO: Show loading state on button during create operation
    // TODO: Disable button during create to prevent double-clicks
    return (
        <div className={styles.actionBar}>
            <Button variant="primary" onClick={onAddRule}>{t('addNewRule')}</Button>
        </div>
    );
};

export default ActionBar;