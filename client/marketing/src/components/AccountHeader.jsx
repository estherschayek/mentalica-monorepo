import React, { useState, useEffect, useRef } from "react";
import { HashLink as Link } from "react-router-hash-link";
import { useTranslation } from "react-i18next";
import "../styles/my-account.css";
import "../styles/mediaqueries.css";
import LanguageSwitcher from '../LanguageSwitcher';

function AccountHeader() {
  const { t } = useTranslation("accountheader");
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileNavRef = useRef(null);
  const hamburgerRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
  }, [menuOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        mobileNavRef.current &&
        !mobileNavRef.current.contains(e.target) &&
        !hamburgerRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header>
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <h1 className="site-title">
          <Link to="/">Mentalica.net</Link>
        </h1>
      </div>
      {/* Desktop Nav */}
      <nav id="desktop-nav">
        <ul className="nav-links">
          <li><Link smooth to="/#mission">{t('mission')}</Link></li>
          <li><Link smooth to="/#quiz">{t('quiz')}</Link></li>
          <li><Link smooth to="/#faq">{t('faq')}</Link></li>
          <li><Link smooth to="/#therapists">{t('therapists')}</Link></li>
          <LanguageSwitcher />
          <li>
            <Link to="/my-account" className="my-account-icon" onClick={handleLinkClick} aria-label={t('myaccount')}>
              <img src="/assets/icons/profile-circle.svg" alt="User Icon" />
            </Link>
          </li>
        </ul>
      </nav>

      {/* Hamburger */}
      <div
        className="hamburger"
        ref={hamburgerRef}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* Mobile Nav */}
      <nav id="mobile-nav" ref={mobileNavRef}>
        <ul className="mobile-nav-links">
          <li><Link smooth to="/#mission" onClick={handleLinkClick}>{t('mission')}</Link></li>
          <li><Link smooth to="/#quiz" onClick={handleLinkClick}>{t('quiz')}</Link></li>
          <li><Link smooth to="/#faq" onClick={handleLinkClick}>{t('faq')}</Link></li>
          <li><Link smooth to="/#therapists" onClick={handleLinkClick}>{t('therapists')}</Link></li>
          <li>
            <Link to="/my-account" className="my-account-icon" onClick={handleLinkClick} aria-label={t('myaccount')}>
              <img src="/assets/icons/profile-circle.svg" alt="User Icon" />
            </Link>
          </li>
          <LanguageSwitcher />
        </ul>
      </nav>
    </header>
  );
}

export default AccountHeader;
