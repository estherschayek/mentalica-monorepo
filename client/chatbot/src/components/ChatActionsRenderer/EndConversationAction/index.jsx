import React from 'react';
import { useTranslation } from 'react-i18next';
import TextBubble from '../../TextBubble';
import Button from '../../../../../commonClient/components/Button/Button';
import styles from './style.module.scss';

const EndConversationAction = ({ endMessage }) => {
    const { t } = useTranslation();
    
    // TODO: Implement PDF generation functionality
    // TODO: Add PDF download/export logic
    // TODO: Consider using libraries like jsPDF or react-pdf
    const handleSaveAsPDF = () => {
        console.log('Save as PDF clicked');
        // TODO: Generate PDF from conversation history
        // TODO: Include user data and conversation flow
        // TODO: Add proper error handling for PDF generation
    };

    // TODO: Implement conversation end functionality
    // TODO: Decide where to redirect user after conversation ends
    // TODO: Options: back to topic selection, back to initial page, or custom redirect
    // TODO: Add conversation summary or feedback collection
    const handleEndConversation = () => {
        console.log('End conversation clicked');
        // TODO: Navigate to appropriate page (topic selection, initial, etc.)
        // TODO: Clear conversation data if needed
        // TODO: Show conversation summary or feedback form
    };

    return (
        <div className={styles.endConversationContainer}>
            <TextBubble text={endMessage} senderType="bot" />
            <div className={styles.endButtons}>
                <Button 
                    variant="outline" 
                    onClick={handleSaveAsPDF}
                    className={styles.endButton}
                >
                    {t('saveAsPDF')}
                </Button>
                <Button 
                    variant="outline" 
                    onClick={handleEndConversation}
                    className={styles.endButton}
                >
                    {t('endConversation')}
                </Button>
            </div>
        </div>
    )
}

export default EndConversationAction; 