import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';
import Input from '../Input';
import Button from '../Button/Button';
import TextWithLink from '../TextWithLink';
import { authService } from '../../api/authApi';
import useAuthStore from '../../stores/authStore';
import { useNavigate } from 'react-router-dom';

const SignIn = ({ onToggleForm }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [loginType, setLoginType] = useState('otp'); // 'otp' or 'password'
  const [step, setStep] = useState('email'); // 'email', 'code'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailChange = (name, value) => {
    setEmail(value);
  };

  const handlePasswordChange = (name, value) => {
    setPassword(value);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      if (loginType === 'otp') {
        await authService.sendOtp(email);
        setStep('code');
      } else {
        const response = await authService.loginWithPassword(email, password);
        // Use user data from server response if available
        const userData = response.user || { email: email };
        login(userData); // רק נתוני משתמש, הטוקן בcookies
        // Navigate to dashboard after successful login
        navigate('/dashboard');
      }
    } catch (err) {
      // Handle specific error messages
      const errorMessage = err.message;
      if (errorMessage.includes('Therapist not found') || errorMessage.includes('User not found')) {
        setError(t('therapistNotFound'));
      } else if (errorMessage.includes('Invalid password')) {
        setError(t('invalidPassword'));
      } else {
        setError(errorMessage || t('loginFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCodeSubmit = async (code) => {
    setLoading(true);
    setError('');
    try {
      const response = await authService.verifyOtp(email, code);
      // Use user data from server response if available
      const userData = response.user || { email: email };
      login(userData); // רק נתוני משתמש, הטוקן בcookies
      // Navigate to dashboard after successful OTP verification
      navigate('/dashboard');
    } catch (err) {
      // Handle specific error messages
      const errorMessage = err.message;
      if (errorMessage.includes('Invalid code')) {
        setError('קוד שגוי. אנא נסה/י שוב.');
      } else if (errorMessage.includes('Code expired')) {
        setError('הקוד פג תוקף. אנא בקש/י קוד חדש.');
      } else if (errorMessage.includes('User not found')) {
        setError(t('userNotFound'));
      } else {
        setError(errorMessage || t('codeVerificationFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setLoading(true);
    setError('');
    try {
      await authService.sendOtp(email);
      console.log('Resending code to:', email);
    } catch (err) {
      // Handle specific error messages for OTP sending
      const errorMessage = err.message;
      if (errorMessage.includes('User not found')) {
        setError(t('userNotFound'));
      } else {
        setError(errorMessage || t('resendFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (step) {
      case 'email':
        return (
          <>
            <div className={styles.loginTypeSelector}>
              <label>
                <input
                  type="radio"
                  name="loginType"
                  value="otp"
                  checked={loginType === 'otp'}
                  onChange={() => setLoginType('otp')}
                />
                {t('loginWithOTP')}
              </label>
              <label>
                <input
                  type="radio"
                  name="loginType"
                  value="password"
                  checked={loginType === 'password'}
                  onChange={() => setLoginType('password')}
                />
                {t('loginWithPassword')}
              </label>
            </div>

            <Input
              type="email"
              label={t('emailAddress')}
              name="email"
              value={email}
              onChange={handleEmailChange}
            />

            {loginType === 'password' && (
              <Input
                type="password"
                label={t('password')}
                name="password"
                value={password}
                onChange={handlePasswordChange}
              />
            )}
            
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? t('loading') : (loginType === 'otp' ? t('sendCode') : t('signIn'))}
            </Button>
          </>
        );
      
      case 'code':
        return <OTPCodeInput onSubmit={handleCodeSubmit} email={email} isLoading={loading} error={error} />;
      
      case 'success': // This case is now obsolete for login, will be handled by SignUp
        return null;
      
      default:
        return null;
    }
  };

  const renderFooter = () => {
    switch (step) {
      case 'email':
        return (
          <TextWithLink 
            text={t('notRegistered')}
            linkText={t('registerHere')}
            onClick={onToggleForm}
          />
        );
      
      case 'code':
        return (
          <TextWithLink 
            text={t('didntReceiveCode')}
            linkText={t('resendCode')}
            onClick={handleResendCode}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{t('expertLogin')}</h1>
      
      <div className={styles.content}>
        {step !== 'success' && (
          <>
            <h2 className={styles.subtitle}>{t('registeredExpertLogin')}</h2>
            <p className={styles.description}>
              {loginType === 'otp'
                ? t('otpLoginDescription')
                : t('passwordLoginDescription')}
            </p>
          </>
        )}
        
        {error && <p className={styles.errorMessage}>{error}</p>}

        <div className={styles.form}>
          {renderContent()}
        </div>

        <div className={styles.footer}>
          {renderFooter()}
        </div>
      </div>
    </div>
  );
};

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
      <p className={styles.phoneDisplay}>{t('codeSentTo')} {email}</p>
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
      <Button onClick={handleSubmit} disabled={!isCodeComplete || isLoading}>
        {isLoading ? t('loading') : t('confirm')}
      </Button>
    </div>
  );
};

export default SignIn; 