import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { apiService } from '../utils/api';
import { API_ENDPOINTS } from '../utils/constants';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    
    try {
      const statsData = await apiService.getAll(API_ENDPOINTS.STATS, navigate);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="טוען נתוני הדשבורד..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">מערכת ניהול Mentalica</h1>
          <p className="page-subtitle">מערכת ניהול מטפלים וארגונים בתחום הבריאות הנפשית</p>
        </header>

        {error && (
          <ErrorMessage 
            message={error} 
            onRetry={fetchStats}
          />
        )}

        <div className="dashboard-grid">
          <div className="dashboard-card dashboard-card--primary">
            <h3>נתונים קבועים</h3>
            <p>מטפלים, ארגונים, שפות ועוד</p>
           <button
  onClick={() => navigate('/data-overview')}
  className="btn btn--primary"
>
  ניהול נתונים
</button>
          </div>

          <div className="dashboard-card dashboard-card--danger">
            <h3>טקסטים קבועים</h3>
            <p>ניהול טקסטים המופיעים במערכת</p>
            <button
              onClick={() => navigate('/text-overview')}
              className="btn btn--danger"
            >
              ערוך טקסטים
            </button>
          </div>

          <div className="dashboard-card dashboard-card--success">
            <h3>סטטיסטיקות</h3>
            <p>נתוני פעילות המערכת</p>
            <button
              onClick={() => navigate('/statistics')}
              className="btn btn--success"
            >
              צפה בסטטיסטיקות
            </button>
          </div>

       
        </div>

        <section className="table-section">
          <div className="table-container">
            <header className="table-header">
              <h2 className="table-title">סטטוס המערכת</h2>
            </header>
            <div className="p-2 text-center">
              <div className="stats-grid">
                <div className="stat-card stat-card--success">
                  <h3>מערכת פעילה</h3>
                  <div className="stat-value stat-value--success">✓</div>
                  <div className="stat-description">כל השירותים תקינים</div>
                </div>
                
                <div className="stat-card stat-card--info">
                  <h3>עדכון אחרון</h3>
                  <div className="stat-value stat-value--info">
                    {new Date().toLocaleDateString('he-IL')}
                  </div>
                  <div className="stat-description">הנתונים מעודכנים</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Dashboard;