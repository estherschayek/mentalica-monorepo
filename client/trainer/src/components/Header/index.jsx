import React, { useState } from 'react';
import useAuthStore from '../../stores/authStore';
import Button from '@commonClient/components/Button/Button';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import styles from './style.module.scss';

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
                <span className={`${styles.welcomeText} ${isAuthenticated ? styles.authenticated : styles.notAuthenticated}`}>
                    {isAuthenticated
                        ? t('welcome', { name: user?.fullName || user?.email })
                        : t('signIn')
                    }
                </span>
                {isAuthenticated && (
                    <Button onClick={handleLogout} variant="primary" className={styles.logoutButton}>
                        {t('logoutButton')}
                    </Button>
                )}
                <button
                    type="button"
                    className={styles.mobileMenuButton}
                    onClick={() => setIsMobileNavOpen((v) => !v)}
                    aria-label="Toggle navigation"
                    aria-expanded={isMobileNavOpen}
                >
                    ☰
                </button>
            </div>
            <nav className={`${styles.navigation} ${isMobileNavOpen ? styles.navigationOpen : ''}`}>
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
                    to="/profile"
                    className={styles.navLink}
                    onClick={() => setIsMobileNavOpen(false)}
                >
                    {t('myProfile')}
                </Link>
            </nav>
        </header>
    );
};

export default Header; 