import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import Button from '../Button/Button';

const OTPCodeInput = ({ onSubmit, email, isLoading, error }) => {
  const { t } = useTranslation();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const inputRefs = Array(6).fill(0).map(() => React.createRef());

  const handleChange = (index, value) => {
    if (value.length > 1) return; // Prevent multiple digits
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Move to next input if value entered
    if (value && index < 5) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Move to previous input on backspace
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handleSubmit = () => {
    const fullCode = code.join('');
    if (fullCode.length === 6) {
      onSubmit(fullCode);
    }
  };

  const isCodeComplete = code.every(digit => digit);

  return (
    <div className={styles.smsCode}>
      <div className={styles.emailDisplay}>{t('codeSentTo')} {email}</div>
      {/* TODO: Implement change email functionality with API call */}
      <div className={styles.changeEmail}>{t('changeEmail')}</div>
      <div className={styles.enterCodeText}>{t('enterCode')}</div>
      {error && <p className={styles.errorMessage}>{error}</p>}
      <div className={styles.codeInputs}>
        {code.map((digit, index) => (
          <input
            key={index}
            ref={inputRefs[index]}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={styles.codeInput}
          />
        ))}
      </div>
            {/* TODO: Implement resend code functionality with rate limiting */}
            <p className={styles.phoneDisplay}>{t('resendCode')}</p>
      <Button onClick={handleSubmit} disabled={!isCodeComplete || isLoading}>
        {isLoading ? t('loading') : t('confirmSignIn')}
      </Button>
    </div>
  );
};

export default OTPCodeInput;

