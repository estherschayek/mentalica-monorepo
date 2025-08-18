import { useState } from 'react';
import RulesTable from '../../components/RulesTable';
import styles from './style.module.scss';
import ActionBar from '../../components/ActionBar';

const GuidanceTable = () => {
    const [rules, setRules] = useState([
        { id: Date.now(), trigger: '', instruction: '', redirect: '' }
    ]);

    // finds the rule by its unique ID to delete it
    const handleDeleteRule = (idToDelete) => {
        setRules(rules.filter((rule) => rule.id !== idToDelete));
    };

    const handleAddRule = () => {
        const newRule = {
            id: Date.now(), // TODO replace with mongo id
            trigger: '',
            instruction: '',
            redirect: ''
        };
        setRules([...rules, newRule]);
    };

        // finds the rule by ID to update the correct field
    const handleUpdateRule = (idToUpdate, field, value) => {
        setRules(rules.map((rule) =>
            rule.id === idToUpdate ? { ...rule, [field]: value } : rule
        ));
    };

    const handleSaveRule = (idToSave) => {
        console.log('Saving rule with ID:', idToSave);
    };

    return (
        <div className={styles.guidanceTable}>
            <h1>Guidance Table</h1>
            <RulesTable
                rules={rules}
                onDelete={handleDeleteRule}
                onUpdate={handleUpdateRule}
                onSave={handleSaveRule}
            />
            <ActionBar onAddRule={handleAddRule} />
        </div>
    );
};

export default GuidanceTable;