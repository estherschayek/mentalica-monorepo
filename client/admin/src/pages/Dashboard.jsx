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
        <LoadingSpinner message="טוען נתוני דשבורד..." />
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
          דשבורד ניהול Mentalica
        </h1>

        {error && (
          <ErrorMessage 
            message={error} 
            onRetry={fetchStats}
          />
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem',
          marginTop: '2rem'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <h3 style={{ color: '#3498db', marginBottom: '1rem' }}>נתונים קבועים</h3>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>
              <p>מטפלים, ארגונים, שפות ועוד</p>
              <button
                onClick={() => navigate('/therapists')}
                style={{
                  marginTop: '1rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#3498db',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                ניהול נתונים
              </button>
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <h3 style={{ color: '#e74c3c', marginBottom: '1rem' }}>טקסטים קבועים</h3>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>
              <p>ניהול טקסטים המופיעים במערכת</p>
              <button
                onClick={() => navigate('/fixed-texts')}
                style={{
                  marginTop: '1rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#e74c3c',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                ערוך טקסטים
              </button>
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <h3 style={{ color: '#27ae60', marginBottom: '1rem' }}>סטטיסטיקות</h3>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>
              <p>נתוני פעילות המערכת</p>
              <button
                onClick={() => navigate('/statistics')}
                style={{
                  marginTop: '1rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#27ae60',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                צפה בסטטיסטיקות
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;