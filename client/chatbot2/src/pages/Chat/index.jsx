import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@commonClient/components/Button/Button';
import styles from './style.module.scss';
import logo from '@commonClient/assets/logo.svg';
import backArrow from '@commonClient/assets/backArrow.svg';
import ChatTopics from '../../components/ChatTopics';
import ChatFlow from '../../components/ChatFlow';
import ChatbotInitial from '../../components/ChatbotInitial';
import useChatStore from '../../stores/chatStore';
import ChatErrorBoundary from '../../errorBoundary/chatErrorBoundary';
import ChatStep from '../../components/ChatFlow/steps/ChatStep';

// Chat flow states - simplified structure
const CHAT_STATES = {
    INITIAL: 'initial',        // Chatbot initial screen with OTP authentication
    TOPIC_SELECTION: 'topic_selection', // Topic selection (ChatTopics)
    CHAT_FLOW: 'chat_flow'     // User registration and active chat flow (ChatFlow)
};

const Chat = () => {
    const { t } = useTranslation();
    const { setChatState, getField, setUserData } = useChatStore();
    const [currentState, setCurrentState] = useState(CHAT_STATES.INITIAL);
    const [currentFlow, setCurrentFlow] = useState(null);

    // Check for chatId in URL params and skip directly to chat flow
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const chatId = urlParams.get('chatId');
        const userId = urlParams.get('userId');
        
        if (chatId) {
            // Store chatId and userId in store
            setUserData({ chatId, userId });
            // Skip directly to chat flow
            setCurrentState(CHAT_STATES.CHAT_FLOW);
            setChatState('chat_flow');
        }
    }, [setChatState, setUserData]);

    const handleStartChat = () => {
        setCurrentState(CHAT_STATES.TOPIC_SELECTION);
        setChatState('topic_selection');
    };

    const handleContinueToVerify = () => {
        setCurrentState(CHAT_STATES.CHAT_FLOW);
        setChatState('chat_flow');
    };

    const handleBackToTopics = () => {
        setCurrentState(CHAT_STATES.TOPIC_SELECTION);
        setChatState('topic_selection');
    };

    // Handle back navigation based on current state
    const handleBackNavigation = () => {
        switch (currentState) {
            case CHAT_STATES.TOPIC_SELECTION:
                setCurrentState(CHAT_STATES.INITIAL);
                setChatState('initial');
                break;
            case CHAT_STATES.CHAT_FLOW:
                setCurrentState(CHAT_STATES.TOPIC_SELECTION);
                setChatState('topic_selection');
                break;
            default:
                break;
        }
    };

    // Show back button for all states except initial
    const showBackButton = currentState !== CHAT_STATES.INITIAL;

    return (
        <div className={styles.chatPage}>
            {/*header - logo is always visible except in chat flow, but back button stays*/}
            {currentState !== CHAT_STATES.CHAT_FLOW && (
                <div className={`${styles.pageHeader} ${currentState !== CHAT_STATES.INITIAL ? styles.pageHeaderSmall : ''}`}>
                    <div></div>
                    <img
                        src={logo}
                        alt="logo"
                        className={`${styles.logo} ${currentState !== CHAT_STATES.INITIAL ? styles.logoSmall : ''}`}
                    />
                    {showBackButton && (
                        <button
                            onClick={handleBackNavigation}
                            className={styles.backButton}
                            aria-label="חזרה"
                        >
                            <img src={backArrow} alt="חזרה" className={styles.backIcon} />
                        </button>
                    )}
                </div>
            )}
            
            {/* Back button for chat flow - only the button, no logo*/}
            {currentState === CHAT_STATES.CHAT_FLOW && (
                <div className={styles.pageHeader}>
                    <div></div>
                    <div></div>
                    <button
                        onClick={handleBackNavigation}
                        className={styles.backButton}
                        aria-label="חזרה"
                    >
                        <img src={backArrow} alt="חזרה" className={styles.backIcon} />
                    </button>
                </div>
            )}

            {/* Main content - changes according to state */}
            <div className={styles.contentArea}>
                {currentState === CHAT_STATES.INITIAL && (
                   <ChatErrorBoundary>
                    <ChatbotInitial 
                   onComplete={({ userId, flow, selectedTopic }) => {
                    setUserData({ userId, selectedTopic, chatId: flow.id });
                    setCurrentFlow(flow); // כאן שמירה של ה-flow שנבחר
                    // setCurrentState(CHAT_STATES.CHAT_FLOW);
                    // setChatState('chat_flow');
                  }}
                    />
                    </ChatErrorBoundary>
                )}

                {currentFlow && (
                    <ChatErrorBoundary>
                    <ChatStep flow={currentFlow} onBack={handleBackNavigation} />
                    </ChatErrorBoundary>
                )}

                {/* {currentState === CHAT_STATES.TOPIC_SELECTION && (
                    <>
                        <ChatTopics />
                        <Button 
                            onClick={handleContinueToVerify}
                            disabled={!getField('selectedTopic')}
                        >
                            {t('continueToVerify')}
                        </Button>
                        <div className={styles.privacyNotice}>
                            {t('emailNotice')}
                        </div>
                    </>
                )}

                {currentState === CHAT_STATES.CHAT_FLOW && (
                    <ChatFlow onBack={handleBackNavigation} />
                )} */}
            </div>

            {/* Footer - conditional */}
            {currentState !== CHAT_STATES.CHAT_FLOW && (
                <div className={styles.pageFooter}>
                    {currentState === CHAT_STATES.INITIAL && (
                        // TODO: add links to about and contact pages
                        <>
                            <div className={styles.buttons}>
                                <Button variant="outline" onClick={() => console.log('About clicked')}>
                                    {t('about')}
                                </Button>
                                <Button variant="outline" onClick={() => console.log('Contact clicked')}>
                                    {t('contact')}
                                </Button>
                            </div>
                            <div className={styles.accessibilityAndPrivacy}>
                                <div className={styles.accessibility}>
                                    {t('accessibility')}
                                </div>
                                <div className={styles.privacy}>
                                    {t('privacy')}
                                </div>
                            </div>
                        </>
                    )}
                    {currentState === CHAT_STATES.TOPIC_SELECTION && (
                        <div className={styles.accessibilityAndPrivacy}>
                            <div className={styles.accessibility}>
                                {t('accessibility')}
                            </div>
                            <div className={styles.privacy}>
                                {t('privacy')}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default Chat;