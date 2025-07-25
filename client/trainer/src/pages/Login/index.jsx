import React, { useState } from 'react';
import SignIn from '../../components/SignIn';
import SignUp from '../../components/SignUp';
import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';

const Login = () => {
  const { t } = useTranslation();
  const [isSignIn, setIsSignIn] = useState(true);

  const toggleForm = () => {
    setIsSignIn(!isSignIn);
  };

  return (
    <div className={styles.container}>
      <div className={styles.formWrapper}>
        {isSignIn ? (
          <SignIn onToggleForm={toggleForm} t={t} />
        ) : (
          <SignUp onToggleForm={toggleForm} t={t} />
        )}
      </div>
    </div>
  );
};

export default Login; 