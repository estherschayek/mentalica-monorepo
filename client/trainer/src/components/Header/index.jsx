import React, { useState } from 'react';
import useAuthStore from '../../stores/authStore';
import Button from '@commonClient/components/Button/Button';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import styles from './style.module.scss';
import menuIcon from '../../assets/images/menu.gif';

const Header = () => {
    const { t } = useTranslation();
    const { isAuthenticated, user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <header className={styles.header}>
            <div className={styles.leftSection}>
                <div className={styles.welcomeGroup}>
                    {isAuthenticated && user?.profileImage && (
                        <div className={styles.profileAvatar} aria-hidden="true">
                            <img src={user.profileImage} alt="" />
                        </div>
                    )}
                    <span className={`${styles.welcomeText} ${isAuthenticated ? styles.authenticated : styles.notAuthenticated}`}>
                        {isAuthenticated
                            ? t('welcome', { name: user?.fullName || user?.email })
                            : t('signIn')
                        }
                    </span>
                </div>
                {isAuthenticated && (
                    <>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className={styles.logoutIconButton}
                            aria-label={t('logoutButton')}
                        >
                            <svg viewBox="0 0 24 24" role="img" focusable="false" aria-hidden="true">
                                <path d="M10 5h2a1 1 0 0 1 1 1v3h-2V7h-1v10h1v-2h2v3a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
                                <path d="M13 12h6m0 0-2.5-2.5M19 12l-2.5 2.5" />
                            </svg>
                        </button>
                        <Button onClick={handleLogout} variant="primary" className={styles.logoutButton}>
                            {t('logoutButton')}
                        </Button>
                    </>
                )}
                <button
                    type="button"
                    className={styles.mobileMenuButton}
                    onClick={() => setIsMobileNavOpen((v) => !v)}
                    aria-label="Toggle navigation"
                    aria-expanded={isMobileNavOpen}
                >
                    <img src={menuIcon} alt="menu" />
                </button>
            </div>
            <nav className={`${styles.navigation} ${isMobileNavOpen ? styles.navigationOpen : ''}`}>
                <Link
                    to="/profile"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
                >
                    {t('myProfile')}
                </Link>
                <Link
                    to="/flow-builder"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
                >
                    {t('flowBuilder')}
                </Link>
                <Link
                    to="/guidance-table"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
                >
                    {t('guidanceTable')}
                </Link>
                <Link
                    to="/therapy-dashboard"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
                >
                    {t('therapyDashboard')}
                </Link>
                <Link
                    to="/facilitator-control-center"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
                >
                    {t('facilitatorControlCenter')}
                </Link>
                <Link
                    to="/llm-therapist-dashboard"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
              >
                    {t('llmTherapistDashboard')}
                </Link>
                <Link 
                    to="/group-router-configuration"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
                >
                    {t('groupRouterConfiguration')}
                </Link>
            </nav>
        </header>
    );
};

export default Header; 