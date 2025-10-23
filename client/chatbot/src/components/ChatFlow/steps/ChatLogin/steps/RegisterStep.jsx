import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from '../style.module.scss';
import Button from '@commonClient/components/Button/Button';
import Input from '@commonClient/components/Input/index';
import AssistantBubble from '../../../../AssistantBubble';

const RegisterStep = ({ 
  onRegisterSuccess,
   onBack,
  loading
 }) => {
  const { t } = useTranslation();
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: ''
  });

  const handleInputChange = (fullName, value) => {
    setFormData(prev => ({
      ...prev,
      [fullName]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // ✅ שליחת נתוני הרשמה לשרת
      const response = await fetch('http://your-server.com/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'הרשמה נכשלה');
      }

      console.log('Registration successful:', data);
      
      // ✅ קריאה לפונקציה שמחזירה לדף התחברות עם הודעת הצלחה
      if (onRegisterSuccess) {
        onRegisterSuccess(formData.email);
      }
    } catch (error) {
      console.error('Error during registration:', error);
      setError(error.message);
    } finally {
    }
  };

  // בדיקת תקינות טופס
  const isFormValid = formData.name && formData.email && formData.phone;

  return (
    <div className={styles.registerStep}>
      {/* הודעת עוזר */}
      <AssistantBubble 
        message={t('registerMessage') || 'נעים להכיר! בוא נרשום אותך למערכת'}
        className={styles.assistantBubble}
      />

      {/* טופס הרשמה */}
      <form onSubmit={handleSubmit} className={styles.registerForm}>
        <div className={styles.inputGroup}>
          <label>{t('name') || 'שם מלא'}</label>
          <Input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            placeholder={t('namePlaceholder') || 'הזן שם מלא'}
            disabled={loading}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('email') || 'אימייל'}</label>
          <Input
            type="email"
            name="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder={t('emailPlaceholder') || 'הזן אימייל'}
            disabled={loading}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('phone') || 'טלפון'}</label>
          <Input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            placeholder={t('phonePlaceholder') || 'הזן מספר טלפון'}
            disabled={loading}
            required
          />
        </div>

        {/* הצגת שגיאה */}
        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        {/* כפתור שליחה */}
        <Button 
          type="submit"
          disabled={loading || !isFormValid}
          className={styles.submitButton}
        >
          {loading ? t('registering') || 'רושם...' : t('submitRegister') || 'הרשמה'}
        </Button>

        {/* כפתור חזרה */}
        <Button 
          variant="outline"
          onClick={onBack}
          disabled={loading}
          className={styles.backButton}
        >
          {t('back') || 'חזרה'}
        </Button>
      </form>
    </div>
  );
};

export default RegisterStep;