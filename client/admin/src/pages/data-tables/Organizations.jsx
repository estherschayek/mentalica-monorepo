import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { SUCCESS_MESSAGES } from '../../utils/constants';

const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    nameHeb: '',
    nameEng: '',
    lastActivity: '',
    membersRegistered: 0,
    membersInactiveYear: 0
  });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchOrganizations = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.ORGANIZATIONS, navigate);
      setOrganizations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      nameHeb: '',
      nameEng: '',
      lastActivity: '',
      membersRegistered: 0,
      membersInactiveYear: 0
    });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.code || !formData.nameHeb) {
      setError('יש למלא את כל השדות החובה');
      return;
    }

    try {
      const dataToSend = {
        ...formData,
        membersRegistered: parseInt(formData.membersRegistered) || 0,
        membersInactiveYear: parseInt(formData.membersInactiveYear) || 0,
        lastActivity: formData.lastActivity ? new Date(formData.lastActivity).toISOString() : null
      };

      if (editing) {
        await apiService.update(API_ENDPOINTS.ORGANIZATIONS, editing._id, dataToSend, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - ארגון`);
      } else {
        await apiService.create(API_ENDPOINTS.ORGANIZATIONS, dataToSend, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - ארגון`);
      }
      
      resetForm();
      fetchOrganizations();
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (organization) => {
    setFormData({
      code: organization.code,
      nameHeb: organization.nameHeb,
      nameEng: organization.nameEng || '',
      lastActivity: organization.lastActivity ? new Date(organization.lastActivity).toISOString().split('T')[0] : '',
      membersRegistered: organization.membersRegistered || 0,
      membersInactiveYear: organization.membersInactiveYear || 0
    });
    setEditing(organization);
    setError('');
    setSuccessMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק ארגון זה?')) {
      return;
    }

    try {
      await apiService.delete(API_ENDPOINTS.ORGANIZATIONS, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} - ארגון`);
      fetchOrganizations();
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('he-IL');
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="טוען רשימת ארגונים..." />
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
          ניהול ארגונים וקהילות
        </h1>

        {error && <ErrorMessage message={error} onRetry={fetchOrganizations} />}
        
        {successMessage && (
          <div style={{
            backgroundColor: '#d4edda',
            color: '#155724',
            padding: '12px',
            borderRadius: '4px',
            border: '1px solid #c3e6cb',
            margin: '1rem 0',
            textAlign: 'center'
          }}>
            {successMessage}
          </div>
        )}

        {/* Form */}
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>
            {editing ? 'עריכת ארגון' : 'הוספת ארגון חדש'}
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '1rem',
              marginBottom: '1.5rem' 
            }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  קוד ארגון *
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="הכנס קוד ארגון"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  שם בעברית *
                </label>
                <input
                  type="text"
                  name="nameHeb"
                  value={formData.nameHeb}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="שם הארגון בעברית"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  שם באנגלית
                </label>
                <input
                  type="text"
                  name="nameEng"
                  value={formData.nameEng}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="Organization name in English"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  תאריך פעילות אחרונה
                </label>
                <input
                  type="date"
                  name="lastActivity"
                  value={formData.lastActivity}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  כמות משויכים שנרשמו
                </label>
                <input
                  type="number"
                  name="membersRegistered"
                  value={formData.membersRegistered}
                  onChange={handleChange}
                  min="0"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="0"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  כמות משויכים לא פעילים שנה+
                </label>
                <input
                  type="number"
                  name="membersInactiveYear"
                  value={formData.membersInactiveYear}
                  onChange={handleChange}
                  min="0"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="0"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="submit"
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: editing ? '#f39c12' : '#3498db',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                {editing ? 'עדכן ארגון' : 'הוסף ארגון'}
              </button>
              
              {editing && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#95a5a6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                >
                  ביטול
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Organizations List */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <h2 style={{ 
            padding: '1rem 2rem', 
            margin: 0, 
            backgroundColor: '#f8f9fa',
            borderBottom: '1px solid #dee2e6',
            color: '#2c3e50'
          }}>
            רשימת ארגונים ({organizations.length})
          </h2>
          
          {organizations.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
              לא נמצאו ארגונים במערכת
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>קוד</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>שם בעברית</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>שם באנגלית</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>פעילות אחרונה</th>
                    <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>משויכים</th>
                    <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>לא פעילים</th>
                    <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>פעולות</th>
                  </tr>
                </thead>
                <tbody>
                  {organizations.map((org) => (
                    <tr key={org._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '1rem' }}>{org.code}</td>
                      <td style={{ padding: '1rem' }}>{org.nameHeb}</td>
                      <td style={{ padding: '1rem' }}>{org.nameEng || '-'}</td>
                      <td style={{ padding: '1rem' }}>{formatDate(org.lastActivity)}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{org.membersRegistered || 0}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{org.membersInactiveYear || 0}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button
                          onClick={() => handleEdit(org)}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#f39c12',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            marginLeft: '0.5rem',
                            fontSize: '0.9rem'
                          }}
                        >
                          ערוך
                        </button>
                        <button
                          onClick={() => handleDelete(org._id)}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#e74c3c',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                          }}
                        >
                          מחק
                        </button>
                      </td>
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

export default Organizations;