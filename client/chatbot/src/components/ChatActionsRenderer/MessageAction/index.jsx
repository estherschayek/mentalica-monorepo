import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../../TextBubble';

const MessageAction = ({ action }) => {
    const messageText = typeof action.content === 'string' 
        ? action.content 
        : action.content?.text || JSON.stringify(action.content);
    
    return <TextBubble text={messageText} senderType="bot" />;
}

export default MessageAction;