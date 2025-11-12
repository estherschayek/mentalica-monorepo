import React, { useState, useEffect, useRef } from "react";
import { HashLink as Link } from "react-router-hash-link";
import { useTranslation } from "react-i18next";
import "../styles/styles.css";
import "../styles/mediaqueries.css";
import LanguageSwitcher from '../LanguageSwitcher';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileNavRef = useRef(null);
  const hamburgerRef = useRef(null);
  const { t } = useTranslation('header');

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
          <li><Link smooth to="/faq">{t('faq')}</Link></li>
          <li><a href={`${window.location.origin}/chatbot2/`}>{t('chatbot')}</a></li>
          <li><a href={`${window.location.origin}/ai-agent-gen/`}>{t('ai_chat')}</a></li>
          {/* dropdown for the video */}          
          <li className="dropdown">
            <span>{t('video_chat')}</span>
              <ul className="dropdown-menu">
                <li><a href={`${window.location.origin}/video/videoOneOne/`}>{t('video_one_on_one')}</a></li>
                <li><a href={`${window.location.origin}/video/group/`}>{t('video_group')}</a></li>
              </ul>
          </li>

          <li><a href={`${window.location.origin}/trainer/`}>{t('therapists')}</a></li>
          <li><a href={`${window.location.origin}/admin/`}>Admin</a></li>
          <LanguageSwitcher />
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
          <li><Link smooth to="/faq" onClick={handleLinkClick}>{t('faq')}</Link></li>
          <li><a href={`${window.location.origin}/chatbot2/`}>{t('chatbot')}</a></li>
          <li><a href={`${window.location.origin}/ai-agent-gen/`}>{t('ai_chat')}</a></li>
          {/* dropdown for the video */}          
          <li className="dropdown">
            <span>{t('video_chat')}</span>
              <ul className="dropdown-menu">
                <li><a href={`${window.location.origin}/video/videoOneOne/`}>{t('video_one_on_one')}</a></li>
                <li><a href={`${window.location.origin}/video/group/`}>{t('video_group')}</a></li>
              </ul>
          </li>
          
          <li><a href={`${window.location.origin}/trainer/`} onClick={handleLinkClick}>{t('therapists')}</a></li>
          <li><a href={`${window.location.origin}/admin/`}>Admin</a></li>
          <LanguageSwitcher />
        </ul>
      </nav>
    </header>
  );
}

export default Header;
