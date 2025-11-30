import React from 'react';
import { useTranslation } from 'react-i18next';
import ActionRenderer from '../../ActionRenderer/Index';
import styles from '../style.module.scss'; // Import styles from the parent
import { getActionTypeLabel } from '../../../i18n/actionTypeLabel';

const ActionList = ({ actions }) => {
    const { t } = useTranslation();
    
    console.log("👉 ActionList received actions:", actions);

    // Get the display name for action types (centralized)
    const getActionDisplayName = (actionType) => getActionTypeLabel(t, actionType);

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
                actions.map((action, index) => (
                    <div key={action.id} className={styles.actionItem}>
                        <div className={styles.actionHeader}>
                            <span className={styles.actionNumber}>{index + 1}.</span>
                            <span className={styles.actionTypeBadge}>
                                {getActionDisplayName(action.type)}
                            </span>
                        </div>
                        <div className={styles.actionContent}>
                            <ActionRenderer
                                action={action.type}
                                value={action.content}
                                isDisabled={true}
                                isReadOnly={true}
                            />
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default ActionList;