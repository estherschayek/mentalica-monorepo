import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';

const ConversationsList = ({ onConversationSelect }) => {
    const { t } = useTranslation();

    // TODO: Replace with real API call to fetch user conversations
    // TODO: Add loading state while fetching conversations
    // TODO: Handle server errors when loading conversations
    const mockConversations = [
        {
            id: '1',
            title: 'נתב שיחה בנושא בריאות הנפש',
            description: 'שיחה שמתמקדת בנושאי בריאות הנפש, תמיכה רגשית ורווחה נפשית',
            createdAt: '2024-01-15',
            lastModified: '2024-01-20',
            hasRules: true
        },
        {
            id: '2',
            title: 'נתב שיחה בנושא בריאות הנפש - בני נוער',
            description: 'שיחה על בריאות הנפש בקרב בני נוער, אתגרים ופתרונות',
            createdAt: '2024-01-10',
            lastModified: '2024-01-18',
            hasRules: false
        },
        {
            id: '3',
            title: 'נתב שיחה בנושא בריאות הנפש - מבוגרים',
            description: 'שיחה על בריאות הנפש בקרב מבוגרים, התמודדות וכלים',
            createdAt: '2024-01-05',
            lastModified: '2024-01-12',
            hasRules: true
        },
        {
            id: '4',
            title: 'נתב שיחה בנושא בריאות הנפש - קהילה',
            description: 'שיחה על קידום בריאות הנפש בקהילה ותמיכה קבוצתית',
            createdAt: '2024-01-01',
            lastModified: '2024-01-08',
            hasRules: false
        }
    ];

    const handleConversationClick = (conversation) => {
        if (onConversationSelect) {
            onConversationSelect(conversation);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2>{t('conversationsTitle')}</h2>
                <p>{t('conversationsDescription')}</p>
            </div>
            
            <div className={styles.conversationsList}>
                {mockConversations.map((conversation) => (
                    <div
                        key={conversation.id}
                        className={styles.conversationItem}
                        onClick={() => handleConversationClick(conversation)}
                    >
                        <div className={styles.conversationInfo}>
                            <h3 className={styles.conversationTitle}>
                                {conversation.title}
                            </h3>
                            <p className={styles.conversationDescription}>
                                {conversation.description}
                            </p>
                            <div className={styles.conversationMeta}>
                                <span className={styles.date}>
                                    {t('createdOn')}: {conversation.createdAt}
                                </span>
                                <span className={styles.date}>
                                    {t('lastModified')}: {conversation.lastModified}
                                </span>
                            </div>
                        </div>
                        
                        <div className={styles.conversationStatus}>
                            {conversation.hasRules ? (
                                <span className={styles.hasRules}>
                                    {t('hasRules')}
                                </span>
                            ) : (
                                <span className={styles.noRules}>
                                    {t('noRules')}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ConversationsList;
