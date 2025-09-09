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

const ActionRenderer = ({ action, onSave, isDisabled = false, value = null }) => {
    // Function to handle save for specific action type
    const handleSave = (actionData) => {
        if (!isDisabled && onSave) {
            onSave(actionData);
        }
    };

    const actionComponent = {
        //each action will get the same parameters - generic for all types
        //TODO: add the other actions: link to existing conversation, link to new conversation
        "choice": <ChoiceAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "openQuestion": <OpenQuestionAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "message": <MessageAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "chatGPT": <ChatGPTAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "uploadImage": <ImageUploadAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "uploadFile": <FileUploadAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "endConversation": <EndConversationAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "link": <LinkAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
        "linkToExistingConversation": <LinkToExistingConversationAction onSave={handleSave} isDisabled={isDisabled} value={value} />,
    }
    
    return (
        <div>
            {actionComponent[action] || <div>Unknown action type: {action}</div>}
        </div>
    )
}

export default ActionRenderer;
