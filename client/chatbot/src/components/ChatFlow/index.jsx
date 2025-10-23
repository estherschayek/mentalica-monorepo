import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import ProgressStatus from '@commonClient/components/ProgressStatus';
import ChatLogin from './steps/ChatLogin';
import ChatStep from './steps/ChatStep';
import Button from '@commonClient/components/Button/Button';

/**
 * ChatFlow - Main component managing user registration and chat flow
 * Architecture: Two main steps with hierarchical substeps
 * 1. login: ChatLogin component (email → code → setup substeps)
 * 2. chat: ChatStep component (active chat interface)
 */
const ChatFlow = ({ onBack }) => {
  const { t } = useTranslation();
  const [mainStep, setMainStep] = useState('login'); // login | chat
  const [currentSubStep, setCurrentSubStep] = useState(0); // Track ChatLogin internal steps

  // Unified progress display - shows all 4 steps across both components
  const allSteps = [
    { label: t('stepEmailInput') },    // ChatLogin substep 0
    { label: t('stepCodeInput') },     // ChatLogin substep 1  
    { label: t('stepSetup') },         // ChatLogin substep 2
    { label: t('stepChat') }           // ChatStep main step
  ];

  // Handle successful completion of ChatLogin flow
  const handleLoginSuccess = () => {
    setMainStep('chat');
    setCurrentSubStep(3); // Set to chat step index
  };

  // Handle substep progression within ChatLogin
  const handleSubStepChange = (stepIndex) => {
    setCurrentSubStep(stepIndex);
  };

  const handleBack = () => {
    if (mainStep === 'chat') {
      // Go back to setup step in ChatLogin
      setMainStep('login');
      setCurrentSubStep(2); // setup step
    } else if (onBack) {
      // Back to topic selection from ChatLogin
      onBack();
    }
  };

  // Render current main step
  const renderMainStep = () => {
    switch (mainStep) {
      case 'login':
        return (
         
          <>
           <ChatLogin 
            onLoginSuccess={handleLoginSuccess}
            onSubStepChange={handleSubStepChange}
            onBack={handleBack}
            hideBackButton={true} // We handle back navigation at ChatFlow level
          />
          <Button >
            להרשמה
          </Button>
          </>
        );
      case 'chat':
        return (
          <ChatStep 
            onBack={handleBack}
          />
        );
      default:
        return null;
    }
  };

  // Different layout for chat step - no progress bar or other elements
  if (mainStep === 'chat') {
    return (
      <div className={styles.chatFlow}>
        {renderMainStep()}
      </div>
    );
  }

  // Standard layout for login flow - includes progress bar
  return (
    <div className={styles.chatFlow}>
      {/* Unified ProgressStatus showing all 4 steps */}
      <ProgressStatus 
        steps={allSteps} 
        currentStep={currentSubStep}
        className={styles.progressStatus}
      />

      {/* Main Content - renders ChatLogin which handles its own layout */}
      {renderMainStep()}
    </div>
  );
};

export default ChatFlow;