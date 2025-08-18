import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import RuleRow from '../RuleRow';

const RulesTable = ({ rules, onUpdate, onDelete, onSave }) => {
    const { t } = useTranslation();
    return (
        <div className={styles.tableContainer}>
            <div className={styles.tableHeader}>
                <h3>{t('tableTitle')}</h3>
            </div>
            <div className={styles.tableWrapper}>
                <table className={styles.rulesTable}>
                    <thead>
                        <tr>
                            <th>{t('trigger')}</th>
                            <th>{t('instruction')}</th>
                            <th>{t('redirect')}</th>
                            <th>{t('actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rules.map((rule) => (
                            <RuleRow
                                key={rule.id}
                                rule={rule}
                                onDelete={onDelete}
                                onUpdate={onUpdate}
                                onSave={onSave}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RulesTable;