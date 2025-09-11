import React from 'react'
import styles from './style.module.scss'
import { useTranslation } from 'react-i18next'
import TopicItem from './TopicItem'
import Tooltip from '../../../../commonClient/components/Tooltip'
import AssistantBubble from '../AssistantBubble'
const ChatTopics = () => {
    const { t } = useTranslation()
    // const messagesRender = () => {
    //     return messages.map((message) => (
    //         <div key={message.id}>{message.message}</div>
    //     ))
    // }

    //TODO: handle topic selection
    //TODO: handle organization chat 


    const topics = [

        t('socialStatus'),
        t('drugUse'),
        t('emotionalDistress'),
        t('relationshipIssues'),
        t('sexualHarassment'),
        t('familyRelations'),
        t('physicalActivity'),
        t('parentingGuidance'),
        t('properNutrition'),
        t('eatingDisorders'),
        t('eatingDisorders'),
        t('physicalActivity'),
        t('parentingGuidance'),
        t('properNutrition'),
        t('eatingDisorders'),
    ]

    const messages = [
        {
            id: 1,
            message: t('start'),
            mode: 'start'
        },
        {
            id: 2,
            message: t('start'),
            mode: 'start'
        }
    ]
    return (
        <div className={styles.chatTopics}>
            <div className={styles.chatTopic}>
                <div className={styles.chatTopicTitle}>
                    {/* {t('chatTopicTitle')} */}
                    <AssistantBubble 
                        message={messages[0].message}
                        className={styles.assistantBubble}
                    />
                </div>
                <div className={styles.topicTitle}>
                    {t('chooseTopic')}
                </div>
                <div className={styles.topicItems}>
                    {topics.map((topic, index) => (
                        <TopicItem key={index} topic={topic} />
                    ))}
                </div>

                {/* Special topic - organization chat - at the bottom */}
                <div className={styles.customTopicSection}>
                    <TopicItem 
                        topic={t('customOrganizationChat')} 
                    />
                    <Tooltip 
                        content={t('customOrganizationChatTooltip')}
                        position="top"
                        className={styles.customTopicTooltip}
                    />
                </div>
            </div>
        </div>
    )
}

export default ChatTopics