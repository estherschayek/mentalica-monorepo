import React from 'react';
import { useTranslation } from 'react-i18next';
import Input from '@commonClient/components/Input';
import Button from '@commonClient/components/Button/Button';
import styles from '../style.module.scss';

const EmailStep = ({
  email,
  onEmailChange,
  onSendCode,
  onNavigateToRegister,
  loading,
  error
}) => {
  const { t } = useTranslation();

  // TODO: Add client-side email validation
  // TODO: Add debounced email validation while typing
  const isValidEmail = email && email.includes('@');
  const isEmailNotFoundError = error && error.includes('לא נמצא');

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
          // onChange={(e) => onEmailChange('email', e.target.value)}
          placeholder={t('emailPlaceholder') || 'הזן אימייל'}
          disabled={loading}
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
      {/* כפתור הרשמה - מופיע רק אם המייל לא קיים */}
      {isEmailNotFoundError && (
        <div className={styles.registerSection}>
          <div className={styles.registerText}>
            {t('notRegisteredYet') || 'עדיין לא רשום?'}
          </div>
          <Button
            variant="outline"
            onClick={onNavigateToRegister}
            className={styles.registerButton}
          >
            {t('register') || 'הרשמה'}
          </Button>
        </div>
      )}
    </>
  );
};

export default EmailStep;