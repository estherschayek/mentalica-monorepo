import React from 'react';
import { useTranslation } from 'react-i18next';
import ActionRenderer from '../../ActionRenderer/Index';
import styles from '../style.module.scss'; // Import styles from the parent

const ActionList = ({ actions }) => {
    const { t } = useTranslation();

    return (
        <div className={styles.actionList}>
            {actions.length > 0 && (
                <h4 className={styles.listTitle}>
                    {t('savedActions', { count: actions.length })}
                </h4>
            )}
           
            {actions.length === 0 ? (
                <p className={styles.emptyListMessage}>{t('noActionsInBranch')}</p>
            ) : (
                actions.map((action) => (
                    <div key={action.id} className={styles.actionItem}>
                        <ActionRenderer
                            action={action.type}
                            value={action.content}
                            isDisabled={true}
                        />
                    </div>
                ))
            )}
        </div>
    );
};

export default ActionList;