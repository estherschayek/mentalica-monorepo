import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../../TextBubble';

const OpenQuestionAction = ({ action }) => {
    return <TextBubble text={action.content.question} senderType="bot" />;
}

export default OpenQuestionAction;