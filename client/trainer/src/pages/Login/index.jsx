import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SignIn from '../../components/SignIn';
import SignUp from '../../components/SignUp';
import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../../stores/authStore';

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate(); 
  const [isSignIn, setIsSignIn] = useState(true);
  // const checkAuth = useAuthStore(state => state.checkAuth);

  // useEffect(() => {
  //   checkAuth();
  // }, []);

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
        
        {/* תיקון: שימוש ב-navigate במקום window.location.href */}
        <button 
          onClick={() => navigate('/guidance-table')}
          style={{marginTop: '20px', padding: '10px', backgroundColor: '#orange'}}
        >
          לחצו כאן לראות את הטבלה החדשה (זמני)
        </button>
      </div>
    </div>
  );
};

export default Login;