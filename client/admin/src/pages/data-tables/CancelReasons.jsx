import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { SUCCESS_MESSAGES } from '../../utils/constants';

const CancelReasons = () => {
  const [cancelReasons, setCancelReasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ code: '', reason: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchCancelReasons = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.CANCEL_REASONS, navigate);
      setCancelReasons(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ code: '', reason: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.code || !formData.reason) {
      setError('יש למלא את כל השדות');
      return;
    }

    try {
      await apiService.create(API_ENDPOINTS.CANCEL_REASONS, formData, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - סיבת ביטול`);
      resetForm();
      fetchCancelReasons();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    fetchCancelReasons();
  }, []);

  if (loading) return <Layout><LoadingSpinner message="טוען רשימת סיבות ביטול..." /></Layout>;

  return (
    <Layout>
      <div>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#2c3e50' }}>
          ניהול סיבות ביטול שיחות
        </h1>

        {error && <ErrorMessage message={error} onRetry={fetchCancelReasons} />}
        {successMessage && (
          <div style={{
            backgroundColor: '#d4edda', color: '#155724', padding: '12px',
            borderRadius: '4px', border: '1px solid #c3e6cb', margin: '1rem 0', textAlign: 'center'
          }}>
            {successMessage}
          </div>
        )}

        <div style={{
          backgroundColor: 'white', padding: '2rem', borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '2rem'
        }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>הוספת סיבת ביטול חדשה</h2>
          
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>קוד סיבה *</label>
                <input type="text" name="code" value={formData.code} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="USER_NO_SHOW, TECH_ISSUE..." required />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>תיאור הסיבה *</label>
                <input type="text" name="reason" value={formData.reason} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="הצד השני לא הופיע לשיחה" required />
              </div>
            </div>
            <button type="submit" style={{
              padding: '0.75rem 1.5rem', backgroundColor: '#3498db', color: 'white',
              border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem'
            }}>הוסף סיבת ביטול</button>
          </form>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <h2 style={{ padding: '1rem 2rem', margin: 0, backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6', color: '#2c3e50' }}>
            רשימת סיבות ביטול ({cancelReasons.length})
          </h2>
          {cancelReasons.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>לא נמצאו סיבות ביטול במערכת</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>קוד</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>תיאור הסיבה</th>
                  </tr>
                </thead>
                <tbody>
                  {cancelReasons.map((reason) => (
                    <tr key={reason._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '1rem' }}>{reason.code}</td>
                      <td style={{ padding: '1rem' }}>{reason.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CancelReasons;