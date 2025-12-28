import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';

const DataOverview = () => {
  const navigate = useNavigate();

  const dataCategories = [
    {
      title: 'מטפלים',
      description: 'ניהול רשימת מטפלים והתמחויותיהם',
      path: '/therapists',
      icon: '👨‍⚕️',
      color: 'primary'
    },
    {
      title: 'ארגונים וקהילות',
      description: 'ניהול רשימת הארגונים והקהילות במערכת',
      path: '/organizations',
      icon: '🏢',
      color: 'success'
    },
    {
      title: 'סוגי פעולות',
      description: 'ניהול סוגי פעולות לנתב שיחות',
      path: '/action-types',
      icon: '⚙️',
      color: 'warning'
    },
    {
      title: 'שפות',
      description: 'ניהול שפות המערכת',
      path: '/languages',
      icon: '🌐',
      color: 'info'
    },
    {
      title: 'מגדרים',
      description: 'ניהול רשימת המגדרים',
      path: '/genders',
      icon: '👥',
      color: 'secondary'
    },
   {
    title: 'טווחי גילאים',
    description: 'ניהול רשימת הטווחי גילאים',
    path: '/ages',
    icon: '🎢',
    color: 'gold'
   },
    {
      title: 'סיבות ביטול',
      description: 'ניהול סיבות ביטול שיחות',
      path: '/cancel-reasons',
      icon: '❌',
      color: 'danger'
    },
    {
      title: 'משתמשים ארגוניים',
      description: 'ניהול משתמשים ארגוניים וקהילתיים',
      path: '/org-users',
      icon: '👤',
      color: 'indigo'
    },
    {
      title: 'שיטות ייעוץ',
      description: 'ניהול שיטות הייעוץ הזמינות',
      path: '/consultingMethods',
      icon: '💬',
      color: 'teal'
    },
    {
      title: 'רגשות',
      description: 'ניהול רשימת הרגשות',
      path: '/emotions',
      icon: '😊',
      color: 'pink'
    },
    {
      title: 'תכונות',
      description: 'ניהול רשימת התכונות',
      path: '/traits',
      icon: '🏷️',
      color: 'purple'
    },
    {
      title: 'צרכים',
      description: 'ניהול רשימת הצרכים',
      path: '/needs',
      icon: '📋',
      color: 'orange'
    },
    {
      title: 'נושאים ותת-נושאים',
      description: 'ניהול רשימת הנושאים ותת-נושאים',
      path: '/topics',
      icon: '📚',
      color: 'red'
    },
    {
      title: 'התמחויות ראשיות ותתיות',
      description: 'ניהול רשימת התמחויות ראשיות ותתיות',
      path: '/specializations',
      icon: '🎯',
      color: 'green'
    }
  ];

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול נתונים קבועים</h1>
          <p className="page-subtitle">בחר את סוג הנתונים שברצונך לנהל</p>
        </header>

        <div className="data-overview-grid">
          {dataCategories.map((category, index) => (
            <div 
              key={index} 
              className={`data-overview-card data-overview-card--${category.color}`}
              onClick={() => navigate(category.path)}
            >
              <div className="data-overview-card__icon">
                {category.icon}
              </div>
              <div className="data-overview-card__content">
                <h3 className="data-overview-card__title">
                  {category.title}
                </h3>
                <p className="data-overview-card__description">
                  {category.description}
                </p>
              </div>
              <div className="data-overview-card__arrow">
                ←
              </div>
            </div>
          ))}
        </div>

        <div className="data-overview-info">
          <div className="form-info">
            <h3>אודות נתונים קבועים:</h3>
            <p>
              הנתונים הקבועים הם המידע הבסיסי שהמערכת זקוקה לו כדי לפעול. 
              כל שינוי בנתונים אלה ישפיע על המערכת כולה, לכן יש לעדכן אותם בזהירות.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DataOverview;