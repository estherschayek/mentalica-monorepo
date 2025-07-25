import React from 'react'
import styles from './style.module.scss'
import assistant from '../../assets/assistant.svg'
import { useTranslation } from 'react-i18next'
import TopicItem from './TopicItem'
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
                    <div className={styles.assistant}>
                        <img src={assistant} alt="assistant" className={styles.assistantIcon} />
                        <div className={styles.messageToUser}>{messages[0].message}</div>
                    </div>


                </div>
                {t('chooseTopic')}
                <div className={styles.topicItems}>
                    {topics.map((topic) => (
                        <TopicItem topic={topic} />
                    ))}
                </div>

                שיחה מותאמת לארגון שלי
            </div>
        </div>
    )
}

export default ChatTopics