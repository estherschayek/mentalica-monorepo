import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';

const Profile = () => {
  const { t } = useTranslation();
  return (
    <div className={styles.profilePage}>
      <h1>{t('profileTitle')}</h1>
      <p>{t('description')}</p>
    </div>
  );
};

export default Profile; 