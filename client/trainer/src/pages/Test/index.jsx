import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Routes, Route, Link } from 'react-router-dom';
import styles from './style.module.scss';

// Import developer test components
import RefaelTests from './developers/refael/RefaelTests';
import AlonTest from './developers/refael/AlonTest';

const Tests = () => {
  const { t } = useTranslation();
  const [newDeveloperName, setNewDeveloperName] = useState('');
  
  // List of existing developers (this could come from a config or database)
  const developers = [
    { name: 'refael', displayName: 'רפאל' },
    { name: 'alon', displayName: 'אלון' },
    // Add more developers here as needed
  ];

  return (
    <div className={styles.testsContainer}>
      <Routes>
        <Route index element={
          <div className={styles.testsHome}>
            <h1 className={styles.title}>{t('title')}</h1>
            <p className={styles.description}>
              {t('description')}
            </p>
            
            <div className={styles.developersGrid}>
              <h2 className={styles.sectionTitle}>{t('existingDevelopers')}</h2>
              <div className={styles.developersList}>
                {developers.map((dev) => (
                  <Link 
                    key={dev.name}
                    to={`/tests/${dev.name}`}
                    className={styles.developerCard}
                  >
                    <div className={styles.developerIcon}>{t('developerIcon')}</div>
                    <h3>{dev.displayName}</h3>
                    <p>{t('developerTestArea')} {dev.displayName}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        } />
        
        <Route path="refael/*" element={<RefaelTests />} />
        <Route path="alon/*" element={<AlonTest />} />
        {/* Add more developer routes here as needed */}
        
      </Routes>
    </div>
  );
}

export default Tests;