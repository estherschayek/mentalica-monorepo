import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import RulesTable from '../../components/RulesTable';
import ConversationsList from '../../components/ConversationsList';
import styles from './style.module.scss';
import ActionBar from '../../components/ActionBar';
import Button from '../../../../commonClient/components/Button/Button';

// TODO: Create API service for guidance rules (CRUD operations)
// TODO: Add error handling and user feedback system
// TODO: Add loading states for all operations
// TODO: Implement optimistic updates with rollback on errors
// TODO: Add validation for rule fields before saving

const GuidanceTable = () => {
    const { t } = useTranslation();
    
    // State for managing the current view and selected conversation
    const [currentView, setCurrentView] = useState('conversations'); // 'conversations' or 'rules'
    const [selectedConversation, setSelectedConversation] = useState(null);
    
    // TODO: Load initial rules from server API on component mount
    // TODO: Show loading state while fetching rules
    // TODO: Handle server errors when loading rules
    const [rules, setRules] = useState([
        { id: Date.now(), trigger: '', instruction: '', redirect: '' }
    ]);

    // Handle conversation selection
    const handleConversationSelect = (conversation) => {
        setSelectedConversation(conversation);
        setCurrentView('rules');
        
        // TODO: Load rules for the selected conversation from server
        // TODO: Show loading state while fetching conversation rules
        // TODO: Handle server errors when loading conversation rules
        
        // For now, reset rules to empty state when selecting a conversation
        if (!conversation.hasRules) {
            setRules([{ id: Date.now(), trigger: '', instruction: '', redirect: '' }]);
        } else {
            // TODO: Load existing rules for this conversation
            setRules([
                { id: Date.now(), trigger: 'דוגמה', instruction: 'מטפל לדוגמה', redirect: 'הפניה לדוגמה' }
            ]);
        }
    };

    // Handle back to conversations list
    const handleBackToConversations = () => {
        setCurrentView('conversations');
        setSelectedConversation(null);
        setRules([{ id: Date.now(), trigger: '', instruction: '', redirect: '' }]);
    };

    // finds the rule by its unique ID to delete it
    const handleDeleteRule = (idToDelete) => {
        // TODO: Send delete request to server API endpoint
        // TODO: Update local state only after successful server response
        // TODO: Show loading state during delete operation
        // TODO: Handle server errors and show user feedback
        setRules(rules.filter((rule) => rule.id !== idToDelete));
    };

    const handleAddRule = () => {
        // TODO: Create new rule on server and get server-generated ID
        // TODO: Update local state only after successful server response
        // TODO: Show loading state during create operation
        // TODO: Handle server errors and show user feedback
        const newRule = {
            id: Date.now(), // TODO: Replace with server-generated MongoDB ID
            trigger: '',
            instruction: '',
            redirect: ''
        };
        setRules([...rules, newRule]);
    };

        // finds the rule by ID to update the correct field
    const handleUpdateRule = (idToUpdate, field, value) => {
        // TODO: Send field update to server API endpoint
        // TODO: Update local state only after successful server response
        // TODO: Consider debouncing to avoid too many server requests
        // TODO: Handle server errors and show user feedback
        setRules(rules.map((rule) =>
            rule.id === idToUpdate ? { ...rule, [field]: value } : rule
        ));
    };

    const handleSaveRule = (idToSave) => {
        // TODO: Send rule to server API endpoint
        // TODO: Update local state only after successful server response
        // TODO: Show loading state during save operation
        // TODO: Handle server errors and show user feedback
        console.log('Saving rule with ID:', idToSave);
    };

    // Render conversations list view
    if (currentView === 'conversations') {
        return (
            <div className={styles.container}>
                <h1 className={styles.headerTitle}>{t('pageTitle')}</h1>
                <ConversationsList onConversationSelect={handleConversationSelect} />
            </div>
        );
    }

    // Render rules table view
    return (
        <div className={styles.container}>
            <div className={styles.headerSection}>
                <Button 
                    variant="outline" 
                    onClick={handleBackToConversations}
                    className={styles.backButton}
                >
                    {t('backToConversations')}
                </Button>
                <h1 className={styles.headerTitle}>
                    {t('rulesForConversation')} {selectedConversation?.title}
                </h1>
            </div>
            
            <RulesTable
                rules={rules}
                onDelete={handleDeleteRule}
                onUpdate={handleUpdateRule}
                onSave={handleSaveRule}
            />
            <div className={styles.floatingActionBar}>
                <ActionBar onAddRule={handleAddRule} />
            </div>
        </div>
    );
};

export default GuidanceTable;