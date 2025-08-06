import React from 'react';
import TextBubble from '../../TextBubble';

const EndConversationAction = ({ endMessage }) => {
    return (
        <TextBubble text={endMessage} senderType="bot" />
    )
}

export default EndConversationAction; 