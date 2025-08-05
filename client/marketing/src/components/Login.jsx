import React from "react";
import { HashLink as Link } from 'react-router-hash-link';
import { useTranslation } from 'react-i18next';
import "../styles/login.css";
import '../styles/mediaqueries.css';

function Login() {
  const { t } = useTranslation('login');

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>{t('title')}</h2>

        <button className="social-btn google">
          <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo" />
          {t('google')}
        </button>

        <button className="social-btn apple">
          <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg" alt="Apple logo"/>
          {t('apple')}
        </button>

        <button className="social-btn facebook">
          <img src="https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_%282019%29.png" alt="Facebook logo"/>
          {t('facebook')}
        </button>

        <div className="divider"><span>{t('divider')}</span></div>

        <form action="/login" method="POST" className="auth-form">
          <label>{t('emailLabel')}</label>
          <input type="email" name="email" required />

          <label>{t('passwordLabel')}</label>
          <input type="password" name="password" required />

          <button type="submit" className="primary-btn">{t('submitButton')}</button>
        </form>

        <p className="switch-text">
          {t('switchTextPrefix')} <Link to="/register">{t('createAccount')}</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
