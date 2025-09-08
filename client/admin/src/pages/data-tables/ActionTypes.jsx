import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { ACTION_TYPES, ACTION_TYPES_LABELS, SUCCESS_MESSAGES } from '../../utils/constants';

const ActionTypes = () => {
  const [actionTypes, setActionTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchActionTypes = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.ACTION_TYPES, navigate);
      setActionTypes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      type: ''
    });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.code || !formData.name || !formData.type) {
      setError('יש למלא את כל השדות החובה');
      return;
    }

    try {
      if (editing) {
        await apiService.update(API_ENDPOINTS.ACTION_TYPES, editing._id, formData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - סוג פעולה`);
      } else {
        await apiService.create(API_ENDPOINTS.ACTION_TYPES, formData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - סוג פעולה`);
      }
      
      resetForm();
      fetchActionTypes();
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (actionType) => {
    setFormData({
      code: actionType.code,
      name: actionType.name,
      type: actionType.type
    });
    setEditing(actionType);
    setError('');
    setSuccessMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק סוג פעולה זה?')) {
      return;
    }

    try {
      await apiService.delete(API_ENDPOINTS.ACTION_TYPES, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} - סוג פעולה`);
      fetchActionTypes();
      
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

  useEffect(() => {
    fetchActionTypes();
  }, []);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="טוען רשימת סוגי פעולות..." />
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
          ניהול סוגי פעולות לנתב שיחות
        </h1>

        {error && <ErrorMessage message={error} onRetry={fetchActionTypes} />}
        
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
            {editing ? 'עריכת סוג פעולה' : 'הוספת סוג פעולה חדש'}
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
                  קוד פעולה *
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
                  placeholder="הכנס קוד פעולה"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  שם הפעולה *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="שם הפעולה"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  סוג הפעולה *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  required
                >
                  <option value="">בחר סוג פעולה</option>
                  {Object.entries(ACTION_TYPES).map(([key, value]) => (
                    <option key={key} value={value}>
                      {ACTION_TYPES_LABELS[key] || value}
                    </option>
                  ))}
                </select>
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
                {editing ? 'עדכן פעולה' : 'הוסף פעולה'}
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

        {/* Action Types List */}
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
            רשימת סוגי פעולות ({actionTypes.length})
          </h2>
          
          {actionTypes.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
              לא נמצאו סוגי פעולות במערכת
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>קוד</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>שם הפעולה</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>סוג</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>תיאור</th>
                    <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>פעולות</th>
                  </tr>
                </thead>
                <tbody>
                  {actionTypes.map((actionType) => (
                    <tr key={actionType._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '1rem' }}>{actionType.code}</td>
                      <td style={{ padding: '1rem' }}>{actionType.name}</td>
                      <td style={{ padding: '1rem' }}>{actionType.type}</td>
                      <td style={{ padding: '1rem', fontSize: '0.9rem', color: '#666' }}>
                        {Object.keys(ACTION_TYPES_LABELS).find(key => ACTION_TYPES_LABELS[key] === actionType.type) ? 
                          ACTION_TYPES_LABELS[Object.keys(ACTION_TYPES_LABELS).find(key => ACTION_TYPES_LABELS[key] === actionType.type)] : 
                          actionType.type}
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button
                          onClick={() => handleEdit(actionType)}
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
                          onClick={() => handleDelete(actionType._id)}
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

        {/* Info Section */}
        <div style={{
          marginTop: '2rem',
          backgroundColor: '#e8f4f8',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #bee5eb'
        }}>
          <h3 style={{ marginBottom: '1rem', color: '#0c5460' }}>סוגי הפעולות הזמינים:</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0.5rem' }}>
            {Object.entries(ACTION_TYPES_LABELS).map(([key, label]) => (
              <div key={key} style={{ fontSize: '0.9rem', color: '#0c5460' }}>
                • {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ActionTypes;