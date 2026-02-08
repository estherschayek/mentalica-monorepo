import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import Button from '../Button/Button';

const OTPCodeInput = ({ onSubmit, email, isLoading, error }) => {
  const { t } = useTranslation();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useMemo(
    () => Array(6).fill(0).map(() => React.createRef()),
    []
  );

  const handleChange = (index, value) => {
    const digits = String(value).replace(/\D/g, "");
    if (digits.length > 1) {
      handlePaste(digits);
      return;
    }
    
    const newCode = [...code];
    newCode[index] = digits;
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

  const handlePaste = (raw) => {
    const digits = String(raw).replace(/\D/g, "").slice(0, 6).split("");
    if (digits.length === 0) return;
    const newCode = Array(6).fill("");
    digits.forEach((d, i) => {
      newCode[i] = d;
    });
    setCode(newCode);
    const nextIndex = Math.min(digits.length, 5);
    if (inputRefs[nextIndex]?.current) {
      inputRefs[nextIndex].current.focus();
    }
  };

  const handleSubmit = () => {
    const fullCode = code.join('');
    if (fullCode.length === 6) {
      onSubmit(fullCode);
    }
  };

  const isCodeComplete = code.every(digit => digit);
  const lastSubmittedRef = useRef(null);

  useEffect(() => {
    if (!isCodeComplete || isLoading) return;
    const fullCode = code.join('');
    if (fullCode.length !== 6 || lastSubmittedRef.current === fullCode) return;
    lastSubmittedRef.current = fullCode;
    onSubmit(fullCode);
  }, [code, isCodeComplete, isLoading, onSubmit]);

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
            type="tel"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => {
              e.preventDefault();
              handlePaste(e.clipboardData.getData("text"));
            }}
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

