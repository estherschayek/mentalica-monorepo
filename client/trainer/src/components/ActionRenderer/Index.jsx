import React from 'react';
import ChoiceAction from './ChoiceAction';
import OpenQuestionAction from './OpenQuestionAction';
import MessageAction from './MessageAction';
import ChatGPTAction from './ChatGPTAction';
import ImageUploadAction from './ImageUploadAction';
import FileUploadAction from './FileUploadAction';
import EndConversationAction from './EndConversationAction';
import LinkAction from './LinkAction';
import LinkToExistingConversationAction from './LinkToExistingConversationAction';
import styles from './style.module.scss';

const ActionRenderer = ({ action, onSave, isDisabled = false, value = null, onChange, willCompleteFlow = false, isReadOnly = false }) => {
    // Function to handle save for specific action type
    const handleSave = (actionData) => {
        if (!isDisabled && onSave) {
            onSave(actionData);
        }
    };

    const actionComponent = {
        //each action will get the same parameters - generic for all types
        //TODO: add the other actions: link to existing conversation, link to new conversation
        "choice": <ChoiceAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
        "openQuestion": <OpenQuestionAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
        "message": <MessageAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
        "chatGPT": <ChatGPTAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
        "uploadImage": <ImageUploadAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
        "uploadFile": <FileUploadAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
        "endConversation": <EndConversationAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} willCompleteFlow={willCompleteFlow} isReadOnly={isReadOnly} />,
        "link": <LinkAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
        "linkToExistingConversation": <LinkToExistingConversationAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} isReadOnly={isReadOnly} />,
    }
    
    return (
        <div>
            {actionComponent[action] || <div>Unknown action type: {action}</div>}
        </div>
    )
}

export default ActionRenderer;
