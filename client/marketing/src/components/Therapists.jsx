import React from "react";
import { useTranslation } from "react-i18next";
import { HashLink as Link } from 'react-router-hash-link';
import "../styles/login.css";
import "../styles/mediaqueries.css";

function Therapists() {
  const { t } = useTranslation("therapists");

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>{t("title")}</h2>

        <form action="/therapist-login" method="POST" className="auth-form">
          <label>{t("email")}</label>
          <input
            type="email"
            name="email"
            required
            placeholder={t("emailPlaceholder")}
          />

          <label>{t("password")}</label>
          <input
            type="password"
            name="password"
            required
            placeholder={t("passwordPlaceholder")}
          />

          <button type="submit" className="primary-btn">{t("submit")}</button>
        </form>

        <p className="switch-text">
          <Link to="/">{t("switch")}</Link>
        </p>
      </div>
    </div>
  );
}

export default Therapists;
