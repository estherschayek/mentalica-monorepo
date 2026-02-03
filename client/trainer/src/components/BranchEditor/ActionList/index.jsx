import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuid } from 'uuid';
import ActionRenderer from '../../ActionRenderer/Index';
import styles from '../style.module.scss'; // Import styles from the parent
import { getActionTypeLabel } from '../../../i18n/actionTypeLabel';
import { confirmAction } from '../../../pages/FlowBuilder/utils/confirmAction';
const ActionList = ({ 
    actions, 
    editingActionId, 
    onStartEdit, 
    onCancelEdit, 
    onUpdateAction, 
    onDeleteAction,
    path 
}) => {
    const { t } = useTranslation();
    const [editingContent, setEditingContent] = useState(null);
    
    console.log("👉 ActionList received actions:", actions);

    // Get the display name for action types (centralized)
    const getActionDisplayName = (actionType) => getActionTypeLabel(t, actionType);

    const handleStartEdit = (action) => {
        // Deep clone the content to avoid mutating the original
        setEditingContent(JSON.parse(JSON.stringify(action.content)));
        onStartEdit(action.id);
    };

    // Handle onChange from ActionRenderer - it sends action objects that need to be converted to content
    const handleContentChange = (action, changeAction) => {
        if (!changeAction || !editingContent) return;
        
        let updatedContent = { ...editingContent };
        
        // Handle different action types from ActionRenderer components
        switch (changeAction.type) {
            case 'UPDATE_CONTENT':
                // For message actions or linkToExistingConversation
                if (action.type === 'linkToExistingConversation') {
                    // For linkToExistingConversation, payload is the entire filter object
                    updatedContent = { ...updatedContent, ...changeAction.payload };
                } else {
                    // For message actions
                    updatedContent.content = changeAction.payload;
                }
                break;
            case 'UPDATE_QUESTION':
                // For choice/openQuestion/chatGPT actions
                updatedContent.question = changeAction.payload;
                break;
            case 'UPDATE_OPTION':
                // For choice actions - update a specific option
                if (action.type === 'choice' && updatedContent.options) {
                    updatedContent.options = updatedContent.options.map((opt, idx) =>
                        idx === changeAction.payload.index
                            ? { ...opt, label: changeAction.payload.value }
                            : opt
                    );
                }
                break;
            case 'ADD_OPTION':
                // For choice actions - add a new option
                if (action.type === 'choice') {
                    updatedContent.options = [
                        ...(updatedContent.options || []),
                        { id: uuid(), label: '' }
                    ];
                }
                break;
            case 'UPDATE_END_MESSAGE':
                // For endConversation actions
                updatedContent.endMessage = changeAction.payload;
                break;
            case 'UPDATE_IMAGE':
                // For uploadImage actions
                updatedContent = { ...updatedContent, ...changeAction.payload };
                break;
            case 'UPDATE_FILE':
                // For uploadFile actions
                updatedContent = { ...updatedContent, ...changeAction.payload };
                break;
            case 'UPDATE_LINK':
                // For link actions
                updatedContent = { ...updatedContent, ...changeAction.payload };
                break;
            case 'UPDATE_CHATGPT_RESPONSE':
                // For chatGPT actions
                updatedContent = { ...updatedContent, ...changeAction.payload };
                break;
            default:
                // For other action types, try to merge the payload directly
                if (changeAction.payload && typeof changeAction.payload === 'object') {
                    updatedContent = { ...updatedContent, ...changeAction.payload };
                } else if (changeAction.payload !== undefined) {
                    // If payload is a primitive, try to update based on action type
                    if (action.type === 'endConversation') {
                        updatedContent.endMessage = changeAction.payload;
                    } else if (action.type === 'message') {
                        updatedContent.content = changeAction.payload;
                    } else {
                        updatedContent = { ...updatedContent, ...changeAction };
                    }
                }
        }
        
        setEditingContent(updatedContent);
    };

    const handleSaveEdit = (actionId) => {
        if (editingContent !== null) {
            onUpdateAction(actionId, editingContent, path);
            setEditingContent(null);
        }
    };

    const handleCancelEdit = () => {
        setEditingContent(null);
        onCancelEdit();
    };

    const handleDelete = async (actionId) => {
    
            onDeleteAction(actionId, path);
       
    };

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
                actions.map((action, index) => {
                    const isEditing = editingActionId === action.id;
                    
                    return (
                        <div key={action.id} className={styles.actionItem}>
                            <div className={styles.actionHeader}>
                                <span className={styles.actionNumber}>{index + 1}.</span>
                                <span className={styles.actionTypeBadge}>
                                    {getActionDisplayName(action.type)}
                                </span>
                                {!isEditing && (
                                    <div className={styles.actionButtons}>
                                        <button 
                                            className={styles.editButton}
                                            onClick={() => handleStartEdit(action)}
                                            title={t('editAction') || 'Edit'}
                                        >
                                            ✏️
                                        </button>
                                        <button 
                                            className={styles.deleteButton}
                                            onClick={() => handleDelete(action.id)}
                                            title={t('deleteAction') || 'Delete'}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                )}
                                {isEditing && (
                                    <div className={styles.actionButtons}>
                                        <button 
                                            className={styles.saveButton}
                                            onClick={() => handleSaveEdit(action.id)}
                                            title={t('saveAction') || 'Save'}
                                        >
                                            ✓
                                        </button>
                                        <button 
                                            className={styles.cancelButton}
                                            onClick={handleCancelEdit}
                                            title={t('cancelEdit') || 'Cancel'}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className={styles.actionContent}>
                                <ActionRenderer
                                    action={action.type}
                                    value={isEditing ? editingContent : action.content}
                                    isDisabled={!isEditing}
                                    isReadOnly={!isEditing}
                                    onChange={isEditing ? (changeAction) => handleContentChange(action, changeAction) : undefined}
                                    onSave={isEditing ? () => handleSaveEdit(action.id) : undefined}
                                />
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default ActionList;