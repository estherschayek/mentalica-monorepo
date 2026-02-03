// client/trainer/src/pages/Profile/index.jsx
import { useNavigate } from 'react-router-dom';
import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../../stores/authStore';
import taliImage from '@commonClient/assets/tali.png';

const Profile = () => {
  const { t } = useTranslation();
  const  user  = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const navigate = useNavigate();

  const displayName = user?.fullName || user?.name || user?.email || '';
  // Check if profileImage is BASE64 (starts with data:image/) or use default
  const avatarSrc = user?.profileImage && typeof user.profileImage === 'string' && user.profileImage.startsWith('data:image/') 
    ? user.profileImage 
    : (user?.profileImage || taliImage);

  const personalFields = [
    { label: t('nameLabel'), value: displayName },
    { label: t('emailLabel'), value: user?.email },
    { label: t('phoneLabel'), value: user?.phone },
    { label: t('organizationLabel'), value: user?.organisation },
    { label: t('roleLabel'), value: user?.role },
  ];

  const professionalFields = [
    { label: t('specializationLabel'), value: user?.majorSpecialization },
    { label: t('secondaryExpertiseLabel'), value: user?.secondSpecialization },
    { label: t('educationLabel'), value: user?.education },
    { label: t('consultingMethodLabel'), value: user?.consultingMethod },
    { label: t('languagesLabel'), value: user?.languages },
    { label: t('licenseNumberLabel'), value: user?.licenseNumber },
  ];

  const pricingFields = [
    { label: t('fullSessionPriceLabel'), value: user?.fullSessionPrice },
    { label: t('shortSessionPriceLabel'), value: user?.shortSessionPrice },
    { label: t('videoConsultingLabel'), value: user?.videoConsulting ? t('yes') : t('no') },
    { label: t('chatDataPermissionLabel'), value: user?.chatDataPermission ? t('yes') : t('no') },
  ];

  const renderField = (field, index) => {
    let displayValue = field.value;

    if (Array.isArray(field.value) && field.value.length > 0) {
      displayValue = field.value.join(', ');
    } else if (Array.isArray(field.value) && field.value.length === 0) {
      displayValue = null;
    }

    return (
      <div key={index} className={styles.fieldItem}>
        <div className={styles.fieldLabel}>{field.label}</div>
        <div className={styles.fieldValue}>{displayValue || t('notProvided')}</div>
      </div>
    );
  };

  const handleEditClick = () => {
    navigate('/update-profile'); // נתיב לעמוד עדכון פרטים
  };

  return (
    !isInitialized ? (
      <div>Loading...</div>
    ) : (
      <div className={styles.profilePage}>
      <div className={styles.card}>
        <div className={styles.headerSection}>
          <div className={styles.avatarWrapper}>
            <img src={avatarSrc} alt={t('profileImageAlt')} className={styles.avatar} />
          </div>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{t('profileTitle')}</h1>
            <p className={styles.subtitle}>{displayName}</p>
            <button className={styles.editButton} onClick={handleEditClick}>
              {t('Edit Profile')}
            </button>
          </div>
        </div>

        <div className={styles.sections}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('personalDetailsSection')}</h2>
            <div className={styles.fieldsGrid}>
              {personalFields.map(renderField)}
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('professionalDetailsSection')}</h2>
            <div className={styles.fieldsGrid}>
              {professionalFields.map(renderField)}
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('pricingSection')}</h2>
            <div className={styles.fieldsGrid}>
              {pricingFields.map(renderField)}
            </div>
          </section>
        </div>
      </div>
    </div>
    ) 
  );
};

export default Profile;
