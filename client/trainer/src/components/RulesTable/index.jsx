import React from 'react';
import styles from './style.module.scss';
import RuleRow from '../RuleRow';

const RulesTable = ({ rules, onUpdate, onDelete, onSave }) => {
    return (
        <table className={styles.rulesTable}>
            <thead>
                <tr>
                    <th>Trigger</th>
                    <th>Instruction</th>
                    <th>Redirect</th>
                    <th>Actions</th>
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
    );
};

export default RulesTable;