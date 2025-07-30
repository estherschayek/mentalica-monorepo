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

const ActionRenderer = ({ action, onSave, conversationFlow, isDisabled = false, initialData = null, currentPath = null }) => {
    // Function to handle save for specific action type
    const handleSave = (actionData) => {
        if (!isDisabled && onSave) {
            onSave(action, actionData); // Pass the action type and data
        }
    };

    const actionComponent = {
        //each action will get the same parameters - generic for all types
        //TODO: add the other actions: link to existing conversation, link to new conversation
        "choice": <ChoiceAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} currentPath={currentPath} />,
        "openQuestion": <OpenQuestionAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
        "message": <MessageAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
        "chatGPT": <ChatGPTAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
        "uploadImage": <ImageUploadAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
        "uploadFile": <FileUploadAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
        "endConversation": <EndConversationAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
        "link": <LinkAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
        "linkToExistingConversation": <LinkToExistingConversationAction onSave={handleSave} isDisabled={isDisabled} initialData={initialData} />,
    }
    
    return (
        <div>
            {actionComponent[action] || <div>Unknown action type: {action}</div>}
        </div>
    )
}

export default ActionRenderer;
