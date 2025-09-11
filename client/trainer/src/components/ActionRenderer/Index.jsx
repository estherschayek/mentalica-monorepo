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

const ActionRenderer = ({ action, onSave, isDisabled = false, value = null, onChange }) => {
    // Function to handle save for specific action type
    const handleSave = (actionData) => {
        if (!isDisabled && onSave) {
            onSave(actionData);
        }
    };

    const actionComponent = {
        //each action will get the same parameters - generic for all types
        //TODO: add the other actions: link to existing conversation, link to new conversation
        "choice": <ChoiceAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "openQuestion": <OpenQuestionAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "message": <MessageAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "chatGPT": <ChatGPTAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "uploadImage": <ImageUploadAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "uploadFile": <FileUploadAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "endConversation": <EndConversationAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "link": <LinkAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
        "linkToExistingConversation": <LinkToExistingConversationAction onSave={handleSave} isDisabled={isDisabled} value={value} onChange={onChange} />,
    }
    
    return (
        <div>
            {actionComponent[action] || <div>Unknown action type: {action}</div>}
        </div>
    )
}

export default ActionRenderer;
