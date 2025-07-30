import React from "react";
import { useTranslation } from "react-i18next";
import { HashLink as Link } from 'react-router-hash-link';
import "../styles/register.css";
import "../styles/mediaqueries.css";

function Register() {
  const { t } = useTranslation("register");

  return (
    <div className="register-wrapper">
      <div className="register-card">
        <h2>{t("title")}</h2>

        <button className="social-btn google">
          <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo" />
          {t("google")}
        </button>

        <button className="social-btn apple">
          <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg" alt="Apple logo" />
          {t("apple")}
        </button>

        <button className="social-btn facebook">
          <img src="https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_%282019%29.png" alt="Facebook logo" />
          {t("facebook")}
        </button>

        <button className="social-btn email">
          <img src="https://upload.wikimedia.org/wikipedia/commons/4/4e/Mail_%28iOS%29.svg" alt="Mail logo" />
          {t("email")}
        </button>

        <label className="checkbox-container">
          <input type="checkbox" defaultChecked />
          {t("newsletter")}
        </label>

        <p className="small-note">{t("unsubscribe")}</p>

        <p className="switch-text">
          {t("switchText")} <Link to="/login">{t("signin")}</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
