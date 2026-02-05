import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import { flowService } from '@commonClient/api/flowApi';

const ConversationsList = ({ onConversationSelect }) => {
    const { t } = useTranslation();
    const [userConversations, setUserConversations] = useState([]);
    const [loadingConversations, setLoadingConversations] = useState(false);
    const [conversationsError, setConversationsError] = useState(null);


    const handleConversationClick = (conversation) => {
        if (onConversationSelect) {
            onConversationSelect(conversation);
        }
    };
      // Load user conversations when component mounts
      useEffect(() => {
        const loadUserConversations = async () => {
            setLoadingConversations(true);
            setConversationsError(null);
            try {
                const response = await flowService.getUserFlows();
                if (response.success) {
                    setUserConversations(response.data || []);
                } else {
                    setConversationsError(response.message || 'שגיאה בטעינת השיחות');
                }
            } catch (error) {
                setConversationsError('שגיאה בטעינת השיחות שלך');
            } finally {
                setLoadingConversations(false);
            }
        };

        loadUserConversations();
    }, []);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2>{t('conversationsTitle')}</h2>
                <p>{t('conversationsDescription')}</p>
            </div>
            
            <div className={styles.conversationsList}>
                {userConversations.map((conversation) => (
                    <div
                        key={conversation.id}
                        className={styles.conversationItem}
                        onClick={() => handleConversationClick(conversation)}
                    >
                        <div className={styles.conversationInfo}>
                            <h3 className={styles.conversationTitle}>
                                {conversation.name}
                            </h3>
                            <p className={styles.conversationDescription}>
                                {conversation.description}
                            </p>
                            <div className={styles.conversationMeta}>
                                <span className={styles.date}>
                                    {t('createdOn')}: {conversation.createdAt}
                                </span>
                                <span className={styles.date}>
                                    {t('lastModified')}: {conversation.updatedAt}
                                </span>
                            </div>
                        </div>
                        
                        <div className={styles.conversationStatus}>
                            {conversation.routingTable != null && conversation.routingTable != undefined ? (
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
