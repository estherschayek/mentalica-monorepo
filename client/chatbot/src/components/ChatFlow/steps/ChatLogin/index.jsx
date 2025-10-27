import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import Button from '@commonClient/components/Button/Button';
import ProgressStatus from '@commonClient/components/ProgressStatus';
import AssistantBubble from '../../../AssistantBubble';
import EmailStep from './steps/EmailStep';
import CodeStep from './steps/CodeStep';
import SetupStep from './steps/SetupStep';
import useChatStore from '../../../../stores/chatStore';
import RegisterStep from './steps/RegisterStep'; // ✅ ייבוא חדש

const ChatLogin = ({ onLoginSuccess, onBack, onSubStepChange }) => {
  const { t } = useTranslation();
  const {
    setEmail: setStoreEmail,
    setUserData: setStoreUserData,
    getUserData,
    setUserId
  } = useChatStore();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('email');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(''); // ✅ הודעת הצלחה חדשה

  // Setup step state variables
  const [userData, setUserData] = useState({
    username: '',
    gender: '',
    birthYear: '',
    chatLanguage: ''
  });

  //ChatLogin steps for ProgressStatus
  const chatLoginSteps = [
    { label: t('stepEmailInput') },
    { label: t('stepCodeInput') },
    { label: t('stepSetup') }
  ];

  // Notify parent component when substep changes for unified progress display
  // When used within ChatFlow, this updates the unified progress bar
  useEffect(() => {
    if (onSubStepChange) {
      const stepIndex = step === 'email' ? 0 : step === 'code' ? 1 : 2;
      onSubStepChange(stepIndex);
    }
  }, [step, onSubStepChange]);

  const handleEmailChange = (name, value) => {
    setEmail(value);
    setStoreEmail(value); // Save to store
    if (error) setError('');
    if (successMessage) setSuccessMessage(''); // ✅ ניקוי הודעת הצלחה

  };

  const handleUserDataChange = (name, value) => {
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
    setStoreUserData({ [name]: value }); // Save to store
    if (error) setError('');
  };

  // const handleSendCode = async () => {
  //   setLoading(true);
  //   setError('');
  //   try {
  //     // TODO: Replace with actual API call to send SMS/email OTP code
  //     // TODO: Validate email format before sending
  //     // TODO: Handle rate limiting and resend functionality
  //     console.log('Sending code to:', email);

  //     // Simulation - remove when implementing real API
  //     await new Promise(resolve => setTimeout(resolve, 1000));
  //     setStep('code');
  //   } catch (error) {
  //     console.error('Error sending code:', error);
  //     // TODO: Handle different error types (network, validation, server errors)
  //     setError(t('sendCodeFailed') || 'Code sending failed. Please try again.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSendCode = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/chatbot/auth/send-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unknown server error');
      }
      if (response.ok) {
        setStep('code');
      }
      else {
        handleNavigateToRegister();
      }
    } catch (error) {
      console.error('Error sending code:', error);
      setError(error.message); // מה שהשרת החזיר
    } finally {
      setLoading(false);

    }
  };

  const handleCodeVerification = async (code) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('chatbot/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });

      if (!response.ok) {
        throw new Error(data.message || 'Unknown server error');
      }
      if (response.ok) {
        // Generate mock userId (in real app, this comes from MongoDB)
        const mockUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setUserId(mockUserId);

        console.log('Starting chat with data:', {
          email,
          ...userData,
          userId: mockUserId
        });
        if (onLoginSuccess) {
          onLoginSuccess();
        }
      }
    } catch (error) {
      console.error('Error verifying code:', error);
      // TODO: Handle specific error types (expired, invalid, too many attempts)
      setError(t('codeVerificationFailed') || 'Code verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartChat = async () => {
    setLoading(true);
    setError('');
    try {
      // TODO: Save user profile data to backend
      // TODO: Create user session and chat room
      // TODO: Validate all required fields are filled
      // TODO: Handle data privacy and GDPR compliance
      // TODO: Pass user data and session info to chat component

    } catch (error) {
      console.error('Error starting chat:', error);
      // TODO: Handle different error types (validation, server, network)
      setError(t('startChatFailed') || 'Failed to start chat. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  // ✅ פונקציה חדשה - ניווט לדף הרשמה
  const handleNavigateToRegister = () => {
    setLoading(true);
    setError('');
    setStep('register');
  };

  // ✅ פונקציה חדשה - הצלחת הרשמה
  const handleRegisterSuccess = (registeredEmail) => {
    setEmail(registeredEmail);
    setStoreEmail(registeredEmail);
    setStep('email');
    setSuccessMessage(t('registrationSuccess') || 'נרשמת בהצלחה! כעת תוכל להתחבר');
  };

  const handleBack = () => {
    setError('');
    setSuccessMessage('');

    if (step === 'register') {
      setStep('email'); // חזרה מהרשמה לאימייל
    } else if (step === 'setup') {
      setStep('code');
    } else if (step === 'code') {
      setStep('email');
    } else if (onBack) {
      onBack();
    }
  };

  // Get bubble message based on current step
  const getBubbleMessage = () => {
    switch (step) {
      case 'email':
        return t('chatLoginMessage');
      case 'code':
        return t('chatLoginMessage');
      case 'setup':
        return 'שלב אחרון לפני תחילת השיחה, אנא בחר/י שם משתמש נעים ומכבד ומלא/י את הנתונים להתאמת השיחה';
      case 'register':
        return null;
      default:
        return t('chatLoginMessage');
    }
  };

  // Render current step
  const renderStep = () => {
    switch (step) {
      case 'email':
        return (
          <EmailStep
            email={email}
            onEmailChange={handleEmailChange}
            onSendCode={handleSendCode}
            onNavigateToRegister={handleNavigateToRegister} // ✅ פונקציה חדשה
            loading={loading}
            error={error}
          />
        );
      case 'code':
        return (
          <CodeStep
            onCodeVerification={handleCodeVerification}
            email={email}
            loading={loading}
            error={error}
          />
        );
      case 'setup':
        return (
          <SetupStep
            userData={userData}
            onDataChange={handleUserDataChange}
            onStartChat={handleSendCode}
            loading={loading}
            error={error}
          />
        );
      case 'register': // ✅ מצב חדש
        return (
          <RegisterStep
            onRegisterSuccess={handleRegisterSuccess}
            onBack={handleBack}
            loading={loading}

          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.chatLogin}>
      {/* ProgressStatus - only show when standalone, not when used as substep in ChatFlow */}
      {!onSubStepChange && (
        <ProgressStatus
          steps={chatLoginSteps}
          currentStep={step === 'email' ? 0 : step === 'code' ? 1 : 2}
          className={styles.progressStatus}
        />
      )}
      {/* ✅ הודעת הצלחה - מוצגת אחרי הרשמה מצליחה */}
      {successMessage && (
        <div className={styles.successMessage}>
          {successMessage}
        </div>
      )}
      {/* ChatLogin assistant message */}
      {
        getBubbleMessage() && (
          <AssistantBubble
            message={getBubbleMessage()}
            className={styles.assistantBubble}
          />
        )
      }
      <AssistantBubble
        message={getBubbleMessage()}
        className={styles.assistantBubble}
      />

      {/* Main Content - step components */}
      <div className={styles.mainContent}>
        {renderStep()}
      </div>

      {/* Back Button */}
      {/* <Button 
        variant="outline" 
        onClick={handleBack}
        className={styles.backButton}
      >
        {step === 'setup' ? 'חזרה לאימות קוד' : step === 'code' ? t('backToEmail') : t('backToTopics')}
      </Button> */}

      {/* Privacy Notice - only show in code step */}
      {
        step === 'code' && (
          <div className={styles.privacyNotice}>
            {t('privacyNotice')}
          </div>
        )
      }
    </div >
  );
};



export default ChatLogin; 