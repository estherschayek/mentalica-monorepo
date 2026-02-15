import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';
import Button from '@commonClient/components/Button/Button';
import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { BackgroundBlobs } from '@/components/background-blobs';

const Dashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const checkAuth = useAuthStore(state => state.checkAuth);

  useEffect(() => {
    checkAuth();
  }, []);


  const handleLogout = async () => {
    await logout(); // The new function already calls the server
    navigate('/login');
  };

  return (
    <div className={`${styles.dashboard} min-h-screen`}>
      <BackgroundBlobs />
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>{t('welcome', { name: user?.fullName || user?.email })}</h1>
          <p className={styles.subtitle}>{t('chooseAction')}</p>
        </header>
        
        <main className={styles.navigation}>
          <Link to="/profile" className={styles.navItem}>
            <h3>{t('myProfile')}</h3>
            <p>{t('myProfileDesc')}</p>
          </Link>

          <Link to="/facilitator-control-center" className={styles.navItem}>
            <h3>{t('facilitatorControlCenter')}</h3>
            <p>{t('facilitatorControlCenterDesc')}</p>
          </Link>
          
          <Link to="/flow-builder" className={styles.navItem}>
            <h3>{t('flowBuilder')}</h3>
            <p>{t('flowBuilderDesc')}</p>
          </Link>
          
          <Link to="/guidance-table" className={styles.navItem}>
            <h3>{t('guidanceTable')}</h3>
            <p>{t('guidanceTableDesc')}</p>
          </Link>

          <Link to="/therapy-dashboard" className={styles.navItem}>
            <h3>{t('therapyDashboard')}</h3>
            <p>{t('therapyDashboardDesc')}</p>
          </Link>

          <Link to="/group-router-configuration" className={styles.navItem}>
            <h3>{t('groupRouterConfiguration')}</h3>
            <p>{t('groupRouterConfigurationDesc')}</p>
          </Link>

          <Link to="/llm-therapist-dashboard" className={styles.navItem}>
            <h3>{t('llmTherapistDashboard')}</h3>
            <p>{t('llmTherapistDashboardDesc')}</p>
          </Link>
        </main>

      </div>
    </div>
  );
};

export default Dashboard; 