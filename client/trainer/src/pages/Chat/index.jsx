import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button/Button';
import styles from './style.module.scss';
import logo from '../../assets/logo.svg';
import ChatTopics from '../../components/ChatTopics';

const Chat = () => {
    const { t } = useTranslation();
    const [chatStarted, setChatStarted] = useState(false);

    const handleStartChat = () => {
        setChatStarted(true);
    };

    const handleContinueToVerify = () => {
        //TODO: handle continue to verify
    };

    return (
        <div className={styles.chatPage}>
            {!chatStarted ? (
                <>
                    {/* main content */}
                    <div className={styles.pageMain}>
                        <img src={logo} alt="logo" className={styles.logo} />
                        <div className={styles.titleContainer}>
                            <div className={styles.title}>
                                {t('title')}
                            </div>
                            <div className={styles.subtitle}>
                                {t('subtitle')}
                            </div>
                        </div>
                        <Button onClick={handleStartChat}>
                            {t('startChat')}
                        </Button>
                    </div>

                    {/* Footer */}
                    <div className={styles.pageFooter}>
                        <div className={styles.buttons}>
                            <Button variant="outline">
                                {t('about')}
                            </Button>
                            <Button variant="outline">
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
                    </div>
                </>
            ) : (
                <div className={styles.pageMain}>
                    <ChatTopics />
                    <Button onClick={handleContinueToVerify}>
                        {t('continueToVerify')}
                    </Button>
                </div>
            )}
        </div>
    )           
}

export default Chat;