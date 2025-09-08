import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { SUCCESS_MESSAGES } from '../../utils/constants';

const Genders = () => {
  const [genders, setGenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ code: '', name: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchGenders = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.GENDERS, navigate);
      setGenders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ code: '', name: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.code || !formData.name) {
      setError('יש למלא את כל השדות');
      return;
    }

    try {
      await apiService.create(API_ENDPOINTS.GENDERS, formData, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - מגדר`);
      resetForm();
      fetchGenders();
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
    fetchGenders();
  }, []);

  if (loading) return <Layout><LoadingSpinner message="טוען רשימת מגדרים..." /></Layout>;

  return (
    <Layout>
      <div>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#2c3e50' }}>
          ניהול מגדרים
        </h1>

        {error && <ErrorMessage message={error} onRetry={fetchGenders} />}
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
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>הוספת מגדר חדש</h2>
          
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>קוד מגדר *</label>
                <input type="text" name="code" value={formData.code} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="M, F, O..." required />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>שם המגדר *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="זכר, נקבה, אחר..." required />
              </div>
            </div>
            <button type="submit" style={{
              padding: '0.75rem 1.5rem', backgroundColor: '#3498db', color: 'white',
              border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem'
            }}>הוסף מגדר</button>
          </form>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <h2 style={{ padding: '1rem 2rem', margin: 0, backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6', color: '#2c3e50' }}>
            רשימת מגדרים ({genders.length})
          </h2>
          {genders.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>לא נמצאו מגדרים במערכת</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>קוד</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>שם המגדר</th>
                  </tr>
                </thead>
                <tbody>
                  {genders.map((gender) => (
                    <tr key={gender._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '1rem' }}>{gender.code}</td>
                      <td style={{ padding: '1rem' }}>{gender.name}</td>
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

export default Genders;