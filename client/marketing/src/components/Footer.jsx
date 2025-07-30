import React from "react";
import { HashLink as Link } from "react-router-hash-link";
import { useTranslation } from "react-i18next";
import "../styles/styles.css";
import "../styles/mediaqueries.css";

function Footer() {
  const { t } = useTranslation("footer");

  return (
    <footer className="footer">
      <nav className="footer-nav">
        <ul className="footer-links">
          <li><Link smooth to="/#mission">{t("mission")}</Link></li>
          <li><Link to="/faq">{t("faq")}</Link></li>
          <li><Link to="/therapists">{t("therapists")}</Link></li>
          <li><Link smooth to="/#quiz">{t("quiz")}</Link></li>
          <li><Link to="/">{t("privacy")}</Link></li>
          <li><Link to="/terms">{t("terms")}</Link></li>
          <li><Link to="/">{t("cookies")}</Link></li>
          <li><Link smooth to="/#testimonies">{t("testimonies")}</Link></li>
          <li><Link smooth to="/#contact">{t("contact")}</Link></li>
        </ul>
      </nav>
      <div className="footer-socials">
        <a href="/" aria-label="Facebook">
          <img src="/assets/icons/facebook.svg" alt="Facebook" />
        </a>
        <a href="/" aria-label="LinkedIn">
          <img src="/assets/icons/linkedin.svg" alt="LinkedIn" />
        </a>
        <a href="/" aria-label="Twitter">
          <img src="/assets/icons/x.svg" alt="X" />
        </a>
      </div>
      <p className="footer-copy">{t("copyright")}</p>
    </footer>
  );
}

export default Footer;
