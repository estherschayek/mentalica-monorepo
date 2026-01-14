// steps/SetupStep.jsx
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import Input from "@commonClient/components/Input";
import Button from "@commonClient/components/Button/Button";
import circleIcon from "@commonClient/assets/circle.svg";
import styles from "../style.module.scss";

const SetupStep = ({ userData, onDataChange, onStartChat, loading, error }) => {
  const { t } = useTranslation();

  const genderOptions = ["זכר", "נקבה", "אחר"];
  const currentYear = new Date().getFullYear();
  const birthYearOptions = Array.from({ length: 80 }, (_, i) => String(currentYear - 13 - i));

  // ✅ חובה: קודים שמתאימים לשרת (preferredLanguage / language)
  const languageOptions = useMemo(
    () => [
      { value: "he", label: "עברית" },
      { value: "en", label: "English" },
      { value: "ar", label: "العربية" },
      { value: "ru", label: "Русский" },
    ],
    []
  );

  const { nickname = "", gender = "", birthYear = "", language = "he" } = userData;

  const isDataValid = nickname?.trim() && gender && String(birthYear).trim() && language;

  return (
    <div className={styles.setupContainer}>
      <div className={styles.usernameContainer}>
        <Input
          type="text"
          label="שם או כינוי לשמירה על פרטיותך"
          value={nickname}
          onChange={onDataChange}
          name="nickname"
          className={styles.usernameInput}
        />
      </div>

      <div className={styles.setupTitle}>נתונים להתאמת שיחה</div>

      <div className={styles.rowContainer}>
        <div className={styles.halfWidth}>
          <Input
            isDropdown
            label="מגדר"
            placeholder="בחר/י"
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
            isDropdown
            label="שנת לידה"
            placeholder="בחר/י"
            value={birthYear}
            onChange={onDataChange}
            name="birthYear"
            options={birthYearOptions}
            icon={circleIcon}
            className={styles.dropdownInput}
          />
        </div>
      </div>

      <div className={styles.languageContainer}>
        <Input
          isDropdown
          label="שפת השיחה"
          placeholder="בחר/י"
          value={language}
          onChange={onDataChange}
          name="language"
          options={languageOptions}
          icon={circleIcon}
          className={styles.dropdownInput}
        />
      </div>

      {error && <p className={styles.errorMessage}>{error}</p>}

      <Button onClick={onStartChat} disabled={!isDataValid || loading} className={styles.startChatButton}>
        {loading ? t("loading") : "המשך"}
      </Button>
    </div>
  );
};

export default SetupStep;
