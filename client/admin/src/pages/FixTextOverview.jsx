import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';

const FixTextOverview = () => {
  const navigate = useNavigate();

  const dataCategories = [
  
    {
      title: 'אתחולי צ\'אטבוט',
      description: 'ניהול הסבר התחול שיחה בפעם הראשונה',
      path: '/chatBotInitializes',
      icon: '🤖',
      color: 'cyan'
    }
  ];

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול טקסטים קבועים</h1>
          <p className="page-subtitle">בחר את סוג הטקסט שברצונך לנהל</p>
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
            <h3>אודות טקסטים קבועים:</h3>
            <p>
              הטקסטים הקבועים הם המידע הבסיסי שהמערכת זקוקה לו כדי לפעול. 
              כל שינוי בטקסטים אלו ישפיע על המערכת כולה, לכן יש לעדכן אותם בזהירות.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FixTextOverview;