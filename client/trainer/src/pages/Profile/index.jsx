import { useState } from 'react';
import { userSchema, therapistSchema } from '@shared/validationSchemas/usersSchemas';
import styles from './style.module.scss';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../../stores/authStore';
import taliImage from '@commonClient/assets/tali.png';

const Profile = () => {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data when entering edit mode
  const startEditing = () => {
    setFormData({
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      organisation: user?.organisation || '',
      majorSpecialization: user?.majorSpecialization || '',
      secondSpecialization: user?.secondSpecialization || '',
      education: user?.education || '',
      consultingMethod: user?.consultingMethod || '',
      languages: user?.languages || [],
      licenseNumber: user?.licenseNumber || '',
      fullSessionPrice: user?.fullSessionPrice || '',
      shortSessionPrice: user?.shortSessionPrice || '',
      videoConsulting: user?.videoConsulting || false,
      chatDataPermission: user?.chatDataPermission || false,
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData(null);
    setIsEditing(false);
  };

  const validateForm = (data) => {
    const errors = {};
    const schema = data.role === 'therapist' ? therapistSchema : userSchema;
    
    try {
      schema.parse(data);
    } catch (err) {
      err.errors.forEach(error => {
        // Convert Zod error path to field name
        const field = error.path[0];
        errors[field] = t(error.message) || error.message;
      });
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(formData);
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await updateProfile(formData);
      setIsEditing(false);
      setFormData(null);
      setFormErrors({});
    } catch (error) {
      console.error('Failed to update profile:', error);
      setFormErrors({ submit: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const displayName = user?.fullName || user?.name || user?.email || '';
  const avatarSrc = user?.profileImage || taliImage;

  const personalFields = [
    { key: 'fullName', label: t('nameLabel'), value: displayName },
    { key: 'email', label: t('emailLabel'), value: user?.email },
    { key: 'phone', label: t('phoneLabel'), value: user?.phone },
    { key: 'organisation', label: t('organizationLabel'), value: user?.organisation },
    { key: 'role', label: t('roleLabel'), value: user?.role },
  ];

  const professionalFields = [
    { key: 'majorSpecialization', label: t('specializationLabel'), value: user?.majorSpecialization },
    { key: 'secondSpecialization', label: t('secondaryExpertiseLabel'), value: user?.secondSpecialization },
    { key: 'education', label: t('educationLabel'), value: user?.education },
    { key: 'consultingMethod', label: t('consultingMethodLabel'), value: user?.consultingMethod },
    { key: 'languages', label: t('languagesLabel'), value: user?.languages, type: 'array' },
    { key: 'licenseNumber', label: t('licenseNumberLabel'), value: user?.licenseNumber },
  ];

  const pricingFields = [
    { key: 'fullSessionPrice', label: t('fullSessionPriceLabel'), value: user?.fullSessionPrice },
    { key: 'shortSessionPrice', label: t('shortSessionPriceLabel'), value: user?.shortSessionPrice },
    { key: 'videoConsulting', label: t('videoConsultingLabel'), value: user?.videoConsulting, type: 'boolean' },
    { key: 'chatDataPermission', label: t('chatDataPermissionLabel'), value: user?.chatDataPermission, type: 'boolean' },
  ];

  const renderField = (field, index) => {
    if (!isEditing) {
      let displayValue = field.value;
      
      if (Array.isArray(field.value) && field.value.length > 0) {
        displayValue = field.value.join(', ');
      } else if (Array.isArray(field.value) && field.value.length === 0) {
        displayValue = null;
      } else if (field.type === 'boolean') {
        displayValue = field.value ? t('yes') : t('no');
      }
      
      return (
        <div key={index} className={styles.fieldItem}>
          <div className={styles.fieldLabel}>{field.label}</div>
          <div className={styles.fieldValue}>{displayValue || t('notProvided')}</div>
        </div>
      );
    }

    // Editing mode
    const fieldName = field.key;
    const value = formData[fieldName];
    
    return (
      <div key={index} className={styles.fieldItem}>
        <div className={styles.fieldLabel}>{field.label}</div>
        <div className={styles.fieldInput}>
          {field.type === 'boolean' ? (
            <input
              type="checkbox"
              checked={value}
              onChange={(e) => handleChange(fieldName, e.target.checked)}
              disabled={isSubmitting}
              className={`${styles.checkbox} ${formErrors[fieldName] ? styles.inputError : ''}`}
            />
          ) : field.type === 'array' ? (
            <div className={styles.inputWrapper}>
              <input
                type="text"
                value={Array.isArray(value) ? value.join(', ') : value}
                onChange={(e) => handleChange(fieldName, e.target.value.split(',').map(item => item.trim()))}
                disabled={isSubmitting}
                className={`${styles.input} ${formErrors[fieldName] ? styles.inputError : ''}`}
              />
              {formErrors[fieldName] && (
                <div className={styles.errorMessage}>{formErrors[fieldName]}</div>
              )}
            </div>
          ) : (
            <div className={styles.inputWrapper}>
              <input
                type="text"
                value={value}
                onChange={(e) => handleChange(fieldName, e.target.value)}
                disabled={isSubmitting}
                className={`${styles.input} ${formErrors[fieldName] ? styles.inputError : ''}`}
              />
              {formErrors[fieldName] && (
                <div className={styles.errorMessage}>{formErrors[fieldName]}</div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.profilePage}>
      <form onSubmit={handleSubmit} className={styles.card}>
        {formErrors.submit && (
          <div className={styles.submitError}>
            {formErrors.submit}
          </div>
        )}
        <div className={styles.headerSection}>
          <div className={styles.avatarWrapper}>
            <img src={avatarSrc} alt={t('profileImageAlt')} className={styles.avatar} />
          </div>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{t('profileTitle')}</h1>
            <p className={styles.subtitle}>{displayName}</p>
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

        <div className={styles.actions}>
          {!isEditing ? (
            <button
              type="button"
              onClick={startEditing}
              className={styles.editButton}
            >
              {t('editProfile')}
            </button>
          ) : (
            <div className={styles.editActions}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={styles.saveButton}
              >
                {isSubmitting ? t('saving') : t('saveChanges')}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                className={styles.cancelButton}
              >
                {t('cancel')}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default Profile; 