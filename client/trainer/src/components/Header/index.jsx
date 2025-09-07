import React from 'react';
import useAuthStore from '../../stores/authStore';
import Button from '../../../../commonClient/components/Button/Button';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import styles from './style.module.scss';

const Header = () => {
    const { t } = useTranslation();
    const { isAuthenticated, user, logout } = useAuthStore();
    const navigate = useNavigate();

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
            </div>
            <nav className={styles.navigation}>
                <Link to="/flow-builder" className={styles.navLink}>
                    {t('flowBuilder')}
                </Link>
                <Link to="/guidance-table" className={styles.navLink}>
                    {t('guidanceTable')}
                </Link>
                <Link to="/profile" className={styles.navLink}>
                    {t('myProfile')}
                </Link>
            </nav>
            {isAuthenticated && (
                <Button onClick={handleLogout} variant="secondary">
                    {t('logoutButton')}
                </Button>
            )}
        </header>
    );
};

export default Header; 