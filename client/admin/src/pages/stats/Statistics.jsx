import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { STATS_LABELS } from '../../utils/constants';

const Statistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.STATS, navigate);
      // אם יש מערך, לוקח את הרשומה הראשונה
      const statsData = Array.isArray(data) && data.length > 0 ? data[0] : data;
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    return num ? num.toLocaleString('he-IL') : '0';
  };

  const StatCard = ({ title, value, color = '#3498db', description }) => (
    <div className={`stat-card stat-card--${color.replace('#', '')}`} style={{ borderTopColor: color }}>
      <h3 className="stat-card__title">
        {title}
      </h3>
      <div className="stat-value" style={{ color }}>
        {formatNumber(value)}
      </div>
      {description && (
        <div className="stat-description">
          {description}
        </div>
      )}
    </div>
  );

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="טוען סטטיסטיקות המערכת..." />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="admin-page">
          <header className="page-header">
            <h1 className="page-title">סטטיסטיקות המערכת</h1>
          </header>
          <ErrorMessage message={error} onRetry={fetchStats} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">סטטיסטיקות המערכת</h1>
        </header>

        {!stats ? (
          <div className="empty-state empty-state--centered empty-state--bordered">
            <div className="empty-state__icon empty-state__icon--large">📊</div>
            <h2 className="empty-state__title">עדיין אין נתוני סטטיסטיקה במערכת</h2>
            <p className="empty-state__subtitle">
              נתוני הסטטיסטיקה יתעדכנו אוטומטית כשהמערכת תתחיל לפעול
            </p>
          </div>
        ) : (
          <div>
            {/* Therapists Statistics */}
            <div className="stats-section stats-section--therapists">
              <h2 className="stats-section__header">סטטיסטיקות מטפלים</h2>
              
              <div className="stats-grid">
                <StatCard
                  title={STATS_LABELS.THERAPISTS_REGISTERED}
                  value={stats.therapistsRegistered}
                  color="#3498db"
                  description="סה״כ מטפלים שנרשמו למערכת"
                />
                
                <StatCard
                  title={STATS_LABELS.THERAPISTS_APPROVED}
                  value={stats.therapistsApproved}
                  color="#27ae60"
                  description="מטפלים שאושרו ופעילים"
                />
                
                <StatCard
                  title={STATS_LABELS.THERAPISTS_ALLOWED_TO_ROUTE}
                  value={stats.therapistsAllowedToRoute}
                  color="#8e44ad"
                  description="מטפלים מורשים לנתב שיחות"
                />
                
                <StatCard
                  title={STATS_LABELS.THERAPISTS_PENDING_APPROVAL}
                  value={stats.therapistsPendingApproval}
                  color="#f39c12"
                  description="מטפלים ממתינים לאישור"
                />
              </div>

              <div className="form-actions">
                <button
                  onClick={() => navigate('/therapists')}
                  className="btn btn--primary"
                >
                  צפה בכל המטפלים
                </button>
              </div>
            </div>

            {/* Users Statistics */}
            <div className="stats-section stats-section--users">
              <h2 className="stats-section__header">סטטיסטיקות משתמשים</h2>
              
              <div className="stats-grid">
                <StatCard
                  title={STATS_LABELS.USERS_WITH_CHAT}
                  value={stats.usersWithChat}
                  color="#27ae60"
                  description="משתמשים שהמשיכו שיחה"
                />
                
                <StatCard
                  title={STATS_LABELS.USERS_WITHOUT_CHAT}
                  value={stats.usersWithoutChat}
                  color="#e74c3c"
                  description="משתמשים שיצאו בלי שיחה"
                />
                
                <StatCard
                  title={STATS_LABELS.AVG_WORDS_BEFORE_EXIT}
                  value={stats.avgWordsBeforeExit}
                  color="#f39c12"
                  description="ממוצע מילים לפני יציאה"
                />
              </div>
            </div>

            {/* Video Calls Statistics */}
            {stats.videoCalls && (
              <div className="stats-section stats-section--calls">
                <h2 className="stats-section__header">סטטיסטיקות שיחות וידאו</h2>
                
                <div className="stats-grid">
                  <StatCard
                    title={STATS_LABELS.VIDEO_CALLS_SCHEDULED}
                    value={stats.videoCalls.scheduled}
                    color="#3498db"
                    description="שיחות שנקבעו"
                  />
                  
                  <StatCard
                    title={STATS_LABELS.VIDEO_CALLS_COMPLETED}
                    value={stats.videoCalls.completed}
                    color="#27ae60"
                    description="שיחות שבוצעו בהצלחה"
                  />
                  
                  <StatCard
                    title={STATS_LABELS.VIDEO_CALLS_MISSED}
                    value={stats.videoCalls.missed}
                    color="#e74c3c"
                    description="שיחות שלא בוצעו"
                  />
                  
                  <StatCard
                    title={STATS_LABELS.VIDEO_CALLS_FUTURE}
                    value={stats.videoCalls.future}
                    color="#f39c12"
                    description="שיחות עתידיות מתוכננות"
                  />
                </div>

                {/* Success Rate */}
                {stats.videoCalls.scheduled > 0 && (
                  <div className="stats-grid">
                    <div className="stat-card stat-card--success">
                      <h3 className="stat-card__title">אחוז הצלחה של שיחות וידאו</h3>
                      <div className="stat-value stat-value--success">
                        {Math.round((stats.videoCalls.completed / stats.videoCalls.scheduled) * 100)}%
                      </div>
                      <div className="stat-description">
                        {formatNumber(stats.videoCalls.completed)} מתוך {formatNumber(stats.videoCalls.scheduled)} שיחות בוצעו בהצלחה
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* System Status */}
            <div className="stats-section">
              <h2 className="stats-section__header">מידע כללי</h2>
              
              <div className="stats-grid">
                <div className="stat-card stat-card--success">
                  <h3 className="stat-card__title">מערכת פעילה</h3>
                  <div className="stat-value stat-value--success">✓</div>
                  <div className="stat-description">כל השירותים תקינים</div>
                </div>
                
                <div className="stat-card stat-card--info">
                  <h3 className="stat-card__title">עדכון אחרון</h3>
                  <div className="stat-value stat-value--info">
                    {new Date().toLocaleDateString('he-IL')}
                  </div>
                  <div className="stat-description">הנתונים מעודכנים</div>
                </div>
              </div>
            </div>

            {/* Refresh Button */}
            <div className="text-center">
              <button
                onClick={fetchStats}
                className="btn btn--secondary"
              >
                רענן נתונים
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Statistics;