import React from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../../../commonClient/components/Input';
import Button from '../../../../../../../commonClient/components/Button/Button';
import styles from '../style.module.scss';

const EmailStep = ({ 
  email, 
  onEmailChange, 
  onSendCode, 
  loading, 
  error 
}) => {
  const { t } = useTranslation();

  // TODO: Add client-side email validation
  // TODO: Add debounced email validation while typing
  const isValidEmail = email && email.includes('@');

  return (
    <>
      {/* Email Input */}
      <div className={styles.emailContainer}>
        <div className={styles.inputLabel}>{t('emailInputLabel')}</div>
        <Input
          type="email"
          value={email}
          onChange={onEmailChange}
          name="email"
          className={styles.emailInput}
          // TODO: Add email format validation props
        />
        {/* TODO: Implement voice code functionality */}
        <p className={styles.voiceCodeLink}>{t('voiceCode')}</p>
      </div>

      {/* Error Display */}
      {error && <p className={styles.errorMessage}>{error}</p>}

      {/* Send Code Button */}
      <Button 
        onClick={onSendCode} 
        disabled={!isValidEmail || loading}
        className={styles.sendCodeButton}
      >
        {loading ? t('loading') : t('sendCodeButton')}
      </Button>
    </>
  );
};

export default EmailStep;