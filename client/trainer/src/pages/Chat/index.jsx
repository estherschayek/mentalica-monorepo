import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button/Button';
import styles from './style.module.scss';
import logo from '../../assets/logo.svg';
import backArrow from '../../assets/backArrow.svg';
import ChatTopics from '../../components/ChatTopics';
import ChatFlow from '../../components/ChatFlow';

// Chat flow states - simplified structure
const CHAT_STATES = {
    INITIAL: 'initial',        // Welcome screen with "Start Chat" button
    TOPIC_SELECTION: 'topic_selection', // Topic selection (ChatTopics)
    CHAT_FLOW: 'chat_flow'     // User registration and active chat flow (ChatFlow)
};

const Chat = () => {
    const { t } = useTranslation();
    const [currentState, setCurrentState] = useState(CHAT_STATES.INITIAL);

    const handleStartChat = () => {
        setCurrentState(CHAT_STATES.TOPIC_SELECTION);
    };

    const handleContinueToVerify = () => {
        setCurrentState(CHAT_STATES.CHAT_FLOW);
    };

    const handleBackToTopics = () => {
        setCurrentState(CHAT_STATES.TOPIC_SELECTION);
    };

    // Handle back navigation based on current state
    const handleBackNavigation = () => {
        switch (currentState) {
            case CHAT_STATES.TOPIC_SELECTION:
                setCurrentState(CHAT_STATES.INITIAL);
                break;
            case CHAT_STATES.CHAT_FLOW:
                setCurrentState(CHAT_STATES.TOPIC_SELECTION);
                break;
            default:
                break;
        }
    };

    // Show back button for all states except initial
    const showBackButton = currentState !== CHAT_STATES.INITIAL;

    return (
        <div className={styles.chatPage}>
            {/*header - logo is always visible*/}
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

            {/* Main content - changes according to state */}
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

                {currentState === CHAT_STATES.CHAT_FLOW && (
                    <ChatFlow onBack={handleBackNavigation} />
                )}
            </div>

            {/* Footer - conditional */}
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