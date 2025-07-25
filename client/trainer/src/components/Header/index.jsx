import React from 'react';
import useAuthStore from '../../stores/authStore';
import Button from '../Button/Button';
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
        <header style={{
            width: '100%',
            background: '#f3f4f6',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #e5e7eb',
            fontSize: 16
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
                <span style={{ color: isAuthenticated ? '#059669' : '#ef4444', marginLeft: 24 }}>
                    {isAuthenticated
                        ? t('welcome', { name: user?.fullName || user?.email })
                        : t('signIn')
                    }
                </span>
            </div>
            <nav style={{ display: 'flex', gap: 16 }}>
                    <Link to="/flow-builder" style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 500 }}>
                        {t('flowBuilder')}
                    </Link>
                    <Link to="/profile" style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 500 }}>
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