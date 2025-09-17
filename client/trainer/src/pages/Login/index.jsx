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
        <button 
  onClick={() => window.location.href = '/trainer/guidance-table'}
  style={{marginTop: '20px', padding: '10px', backgroundColor: '#orange'}}
>
  לחצו כאן לראות את הטבלה החדשה (זמני)
</button>
      </div>
    </div>
  );
};

export default Login; 