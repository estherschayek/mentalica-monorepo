import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button/Button';
import styles from './style.module.scss';
import logo from '../../assets/logo.svg';
import backArrow from '../../assets/backArrow.svg';
import ChatTopics from '../../components/ChatTopics';
import ProgressStatus from '../../components/ProgressStatus';
import ChatLogin from '../../components/ChatLogin';
import ChatMessagesContainer from '../../components/ChatMessagesContainer';
import AssistantBubble from '../../components/AssistantBubble';

// מצבי השיחה השונים
const CHAT_STATES = {
    INITIAL: 'initial',        // מסך התחלה עם כפתור "התחל שיחה"
    TOPIC_SELECTION: 'topic_selection', // בחירת נושא (ChatTopics)
    LOGIN: 'login',           // אימות מייל (ChatLogin)
    CHAT_ACTIVE: 'chat_active' // השיחה פעילה
};

const Chat = () => {
    const { t } = useTranslation();
    const [currentState, setCurrentState] = useState(CHAT_STATES.INITIAL);

    const handleStartChat = () => {
        setCurrentState(CHAT_STATES.TOPIC_SELECTION);
    };

    const handleContinueToVerify = () => {
        setCurrentState(CHAT_STATES.LOGIN);
    };

    const handleBackToTopics = () => {
        setCurrentState(CHAT_STATES.TOPIC_SELECTION);
    };

    const handleLoginSuccess = () => {
        setCurrentState(CHAT_STATES.CHAT_ACTIVE);
    };

    // Handle back navigation based on current state
    const handleBackNavigation = () => {
        switch (currentState) {
            case CHAT_STATES.TOPIC_SELECTION:
                setCurrentState(CHAT_STATES.INITIAL);
                break;
            case CHAT_STATES.LOGIN:
                setCurrentState(CHAT_STATES.TOPIC_SELECTION);
                break;
            case CHAT_STATES.CHAT_ACTIVE:
                setCurrentState(CHAT_STATES.LOGIN);
                break;
            default:
                break;
        }
    };

    // Show back button for all states except initial
    const showBackButton = currentState !== CHAT_STATES.INITIAL;

    return (
        <div className={styles.chatPage}>
            {/* Header - הלוגו מופיע תמיד */}
            <div className={styles.pageHeader}>
                {showBackButton && (
                    <button
                        onClick={handleBackNavigation}
                        className={styles.backButton}
                        aria-label="חזרה"
                    >
                        <img src={backArrow} alt="חזרה" className={styles.backIcon} />
                    </button>
                )}
                <img
                    src={logo}
                    alt="logo"
                    className={`${styles.logo} ${currentState !== CHAT_STATES.INITIAL ? styles.logoSmall : ''}`}
                />
            </div>

            {/* Main content - משתנה בהתאם למצב */}
            <div className={styles.contentArea}>
                {currentState === CHAT_STATES.INITIAL && (
                    <>
                        <div className={styles.titleContainer}>
                            <div className={styles.title}>
                                {t('chatTitle')}
                            </div>
                            <div className={styles.subtitle}>
                                {t('subtitle')}
                            </div>
                        </div>
                        <Button onClick={handleStartChat}>
                            {t('startChat')}
                        </Button>
                    </>
                )}

                {currentState === CHAT_STATES.TOPIC_SELECTION && (
                    <>
                        <ChatTopics />
                        <Button onClick={handleContinueToVerify}>
                            {t('continueToVerify')}
                        </Button>
                    </>
                )}

                {currentState === CHAT_STATES.LOGIN && (
                    <ChatLogin
                        onLoginSuccess={handleLoginSuccess}
                        hideBackButton={true}
                    />
                )}

                {currentState === CHAT_STATES.CHAT_ACTIVE && (
                    <>
                        <div className={styles.chatHeader}>
                            <AssistantBubble includesBubble={false} />
                            <div className={styles.nameAndSubtitle}>
                                <div className={styles.name}>
                                    טלי
                                </div>
                                <div className={styles.subtitle}>
                                    שיחות אישיות נתמכות AI
                                </div>
                            </div>
                            {/* <img src={logo} alt="logo" className={styles.logoSmall} /> */}
                        </div>
                        <ChatMessagesContainer />
                    </>
                )}
            </div>

            {/* Footer - מותנה */}
            <div className={styles.pageFooter}>
                {currentState === CHAT_STATES.INITIAL && (
                    <div className={styles.buttons}>
                        <Button variant="outline">
                            {t('about')}
                        </Button>
                        <Button variant="outline">
                            {t('contact')}
                        </Button>
                    </div>
                )}
                <div className={styles.accessibilityAndPrivacy}>
                    <div className={styles.accessibility}>
                        {t('accessibility')}
                    </div>
                    <div className={styles.privacy}>
                        {t('privacy')}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Chat;