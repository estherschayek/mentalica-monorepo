import React from "react";
import { useTranslation } from "react-i18next";
import "./styles/language-switcher.css";

function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language;

  const handleChange = (e) => {
    const selectedLang = e.target.value;
    if (selectedLang !== currentLang) {
      i18n.changeLanguage(selectedLang).then(() => {
        document.documentElement.dir = i18n.dir(selectedLang);
      });
    }
  };

  return (
    <div className="language-switcher">
      <select value={currentLang} onChange={handleChange}>
        <option value="he">עברית</option>
        <option value="en">English</option>
      </select>
    </div>
  );
}

export default LanguageSwitcher;
