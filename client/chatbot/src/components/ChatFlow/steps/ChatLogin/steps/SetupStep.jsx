import React from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../../../commonClient/components/Input';
import Button from '../../../../../../../commonClient/components/Button/Button';
import circleIcon from '../../../../../../../commonClient/assets/circle.svg';
import styles from '../style.module.scss';

const SetupStep = ({ 
  userData,
  onDataChange,
  onStartChat,
  loading,
  error 
}) => {
  const { t } = useTranslation();

  // TODO: Load dropdown options from API/configuration
  // TODO: Add localization for dropdown options
  // TODO: Add validation for inappropriate usernames
  const genderOptions = ['זכר', 'נקבה', 'אחר', 'מעדיף/ה לא לציין'];
  const currentYear = new Date().getFullYear();
  const birthYearOptions = Array.from({length: 80}, (_, i) => (currentYear - 13 - i).toString());
  const languageOptions = ['עברית', 'אנגלית', 'ערבית', 'רוסית', 'אמהרית'];

  const { username, gender, birthYear, chatLanguage } = userData;

  // TODO: Add client-side validation for all fields
  // TODO: Add username availability check
  const isDataValid = username && gender && birthYear && chatLanguage;

  return (
    <div className={styles.setupContainer}>
      {/* Username Input */}
      <div className={styles.usernameContainer}>
        <Input
          type="text"
          label="שם או כינוי לשמירה על פרטיותך"
          value={username}
          onChange={onDataChange}
          name="username"
          className={styles.usernameInput}
          // TODO: Add real-time username validation
          // TODO: Add character limit and special characters restriction
        />
      </div>

      {/* Setup Data Title */}
      <div className={styles.setupTitle}>נתונים להתאמת שיחה</div>

      {/* Gender and Birth Year Row */}
      <div className={styles.rowContainer}>
        <div className={styles.halfWidth}>
          <Input
            isDropdown={true}
            label="מגדר"
            placeholder="בחר/י מגדר"
            value={gender}
            onChange={onDataChange}
            name="gender"
            options={genderOptions}
            icon={circleIcon}
            className={styles.dropdownInput}
          />
        </div>
        <div className={styles.halfWidth}>
          <Input
            isDropdown={true}
            label="שנת לידה"
            placeholder="בחר/י שנת לידה"
            value={birthYear}
            onChange={onDataChange}
            name="birthYear"
            options={birthYearOptions}
            icon={circleIcon}
            className={styles.dropdownInput}
          />
        </div>
      </div>

      {/* Chat Language */}
      <div className={styles.languageContainer}>
        <Input
          isDropdown={true}
          label="שפת השיחה"
          placeholder="בחר/י שפת שיחה"
          value={chatLanguage}
          onChange={onDataChange}
          name="chatLanguage"
          options={languageOptions}
          icon={circleIcon}
          className={styles.dropdownInput}
        />
      </div>

      {/* Error Display */}
      {error && <p className={styles.errorMessage}>{error}</p>}

      {/* Start Chat Button */}
      <Button 
        onClick={onStartChat} 
        disabled={!isDataValid || loading}
        className={styles.startChatButton}
      >
        {loading ? t('loading') : 'התחלת שיחה'}
      </Button>
      
      {/* TODO: Add data consent checkbox */}
      {/* TODO: Add terms of service agreement */}
      {/* TODO: Add option to save profile for future sessions */}
    </div>
  );
};

export default SetupStep;