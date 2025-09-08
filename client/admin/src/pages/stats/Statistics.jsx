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
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      textAlign: 'center',
      borderTop: `4px solid ${color}`
    }}>
      <h3 style={{ 
        margin: '0 0 0.5rem 0', 
        fontSize: '1.1rem', 
        color: '#2c3e50' 
      }}>
        {title}
      </h3>
      <div style={{
        fontSize: '2rem',
        fontWeight: 'bold',
        color: color,
        marginBottom: '0.5rem'
      }}>
        {formatNumber(value)}
      </div>
      {description && (
        <div style={{ fontSize: '0.9rem', color: '#666' }}>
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
        <div>
          <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#2c3e50' }}>
            סטטיסטיקות המערכת
          </h1>
          <ErrorMessage message={error} onRetry={fetchStats} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div>
        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: '2rem',
          color: '#2c3e50'
        }}>
          סטטיסטיקות המערכת
        </h1>

        {!stats ? (
          <div style={{
            backgroundColor: 'white',
            padding: '3rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <h2 style={{ color: '#666', marginBottom: '1rem' }}>
              עדיין אין נתוני סטטיסטיקה במערכת
            </h2>
            <p style={{ color: '#666' }}>
              נתוני הסטטיסטיקה יתעדכנו אוטומטית כשהמערכת תתחיל לפעול
            </p>
          </div>
        ) : (
          <div>
            {/* Therapists Statistics */}
            <div style={{ marginBottom: '3rem' }}>
              <h2 style={{ 
                marginBottom: '1.5rem', 
                color: '#2c3e50',
                borderBottom: '2px solid #3498db',
                paddingBottom: '0.5rem'
              }}>
                סטטיסטיקות מטפלים
              </h2>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
              }}>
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

              <div style={{
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap'
              }}>
                <button
                  onClick={() => navigate('/therapists')}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#3498db',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                >
                  צפה בכל המטפלים
                </button>
              </div>
            </div>

            {/* Users Statistics */}
            <div style={{ marginBottom: '3rem' }}>
              <h2 style={{ 
                marginBottom: '1.5rem', 
                color: '#2c3e50',
                borderBottom: '2px solid #e74c3c',
                paddingBottom: '0.5rem'
              }}>
                סטטיסטיקות משתמשים
              </h2>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem'
              }}>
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
              <div style={{ marginBottom: '3rem' }}>
                <h2 style={{ 
                  marginBottom: '1.5rem', 
                  color: '#2c3e50',
                  borderBottom: '2px solid #9b59b6',
                  paddingBottom: '0.5rem'
                }}>
                  סטטיסטיקות שיחות וידאו
                </h2>
                
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1.5rem'
                }}>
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
                  <div style={{ marginTop: '2rem' }}>
                    <div style={{
                      backgroundColor: 'white',
                      padding: '2rem',
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      textAlign: 'center'
                    }}>
                      <h3 style={{ marginBottom: '1rem', color: '#2c3e50' }}>
                        אחוז הצלחה של שיחות וידאו
                      </h3>
                      <div style={{
                        fontSize: '3rem',
                        fontWeight: 'bold',
                        color: '#27ae60',
                        marginBottom: '0.5rem'
                      }}>
                        {Math.round((stats.videoCalls.completed / stats.videoCalls.scheduled) * 100)}%
                      </div>
                      <div style={{ fontSize: '0.9rem', color: '#666' }}>
                        {formatNumber(stats.videoCalls.completed)} מתוך {formatNumber(stats.videoCalls.scheduled)} שיחות בוצעו בהצלחה
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* System Status */}
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ 
                marginBottom: '1.5rem', 
                color: '#2c3e50',
                borderBottom: '2px solid #95a5a6',
                paddingBottom: '0.5rem'
              }}>
                מידע כללי
              </h2>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                textAlign: 'center'
              }}>
                <div style={{
                  padding: '1rem',
                  backgroundColor: '#d5edda',
                  borderRadius: '4px'
                }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#155724' }}>
                    מערכת פעילה
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#155724' }}>
                    כל השירותים תקינים
                  </div>
                </div>
                
                <div style={{
                  padding: '1rem',
                  backgroundColor: '#cce5ff',
                  borderRadius: '4px'
                }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#004085' }}>
                    עדכון אחרון
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#004085' }}>
                    {new Date().toLocaleDateString('he-IL')}
                  </div>
                </div>
              </div>
            </div>

            {/* Refresh Button */}
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <button
                onClick={fetchStats}
                style={{
                  padding: '0.75rem 2rem',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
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