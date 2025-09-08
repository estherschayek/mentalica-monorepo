import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { SUCCESS_MESSAGES, FIXED_TEXT_TYPES, FIXED_TEXT_LABELS } from '../../utils/constants';

const FixedTexts = () => {
  const [fixedTexts, setFixedTexts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    content: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchFixedTexts = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.FIXED_TEXTS, navigate);
      setFixedTexts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ code: '', title: '', content: '' });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.code || !formData.title || !formData.content) {
      setError('יש למלא את כל השדות');
      return;
    }

    try {
      if (editing) {
        await apiService.update(API_ENDPOINTS.FIXED_TEXTS, editing._id, formData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - טקסט קבוע`);
      } else {
        await apiService.create(API_ENDPOINTS.FIXED_TEXTS, formData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - טקסט קבוע`);
      }
      
      resetForm();
      fetchFixedTexts();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (text) => {
    setFormData({
      code: text.code,
      title: text.title,
      content: text.content
    });
    setEditing(text);
    setError('');
    setSuccessMessage('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const getTextTypeLabel = (code) => {
    return FIXED_TEXT_LABELS[code] || code;
  };

  useEffect(() => {
    fetchFixedTexts();
  }, []);

  if (loading) {
    return <Layout><LoadingSpinner message="טוען טקסטים קבועים..." /></Layout>;
  }

  return (
    <Layout>
      <div>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#2c3e50' }}>
          ניהול טקסטים קבועים במערכת
        </h1>

        {error && <ErrorMessage message={error} onRetry={fetchFixedTexts} />}
        {successMessage && (
          <div style={{
            backgroundColor: '#d4edda', color: '#155724', padding: '12px',
            borderRadius: '4px', border: '1px solid #c3e6cb', margin: '1rem 0', textAlign: 'center'
          }}>
            {successMessage}
          </div>
        )}

        {/* Info Section */}
        <div style={{
          backgroundColor: '#e8f4f8', padding: '1.5rem', borderRadius: '8px',
          border: '1px solid #bee5eb', marginBottom: '2rem'
        }}>
          <h3 style={{ marginBottom: '1rem', color: '#0c5460' }}>סוגי הטקסטים הקבועים:</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0.5rem' }}>
            {Object.entries(FIXED_TEXT_LABELS).map(([key, label]) => (
              <div key={key} style={{ fontSize: '0.9rem', color: '#0c5460' }}>
                • <strong>{key}:</strong> {label}
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div style={{
          backgroundColor: 'white', padding: '2rem', borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '2rem'
        }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>
            {editing ? 'עריכת טקסט קבוע' : 'הוספת טקסט קבוע חדש'}
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>קוד טקסט *</label>
                <select name="code" value={formData.code} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  required>
                  <option value="">בחר סוג טקסט</option>
                  {Object.entries(FIXED_TEXT_TYPES).map(([key, value]) => (
                    <option key={key} value={value}>{FIXED_TEXT_LABELS[value] || value}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>כותרת *</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="כותרת הטקסט" required />
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>תוכן הטקסט *</label>
              <textarea name="content" value={formData.content} onChange={handleChange}
                rows="10" style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                placeholder="התוכן המלא של הטקסט הקבוע..." required />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" style={{
                padding: '0.75rem 1.5rem', backgroundColor: editing ? '#f39c12' : '#3498db', color: 'white',
                border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem'
              }}>
                {editing ? 'עדכן טקסט' : 'הוסף טקסט'}
              </button>
              
              {editing && (
                <button type="button" onClick={resetForm} style={{
                  padding: '0.75rem 1.5rem', backgroundColor: '#95a5a6', color: 'white',
                  border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem'
                }}>ביטול</button>
              )}
            </div>
          </form>
        </div>

        {/* Fixed Texts List */}
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <h2 style={{ padding: '1rem 2rem', margin: 0, backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6', color: '#2c3e50' }}>
            רשימת טקסטים קבועים ({fixedTexts.length})
          </h2>
          
          {fixedTexts.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>לא נמצאו טקסטים קבועים במערכת</div>
          ) : (
            <div>
              {fixedTexts.map((text) => (
                <div key={text._id} style={{ borderBottom: '1px solid #dee2e6', padding: '1.5rem 2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ margin: 0, marginBottom: '0.5rem', color: '#2c3e50' }}>{text.title}</h3>
                      <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>
                        <strong>קוד:</strong> {text.code} | <strong>סוג:</strong> {getTextTypeLabel(text.code)}
                      </div>
                    </div>
                    <button onClick={() => handleEdit(text)} style={{
                      padding: '0.5rem 1rem', backgroundColor: '#f39c12', color: 'white',
                      border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem'
                    }}>ערוך</button>
                  </div>
                  
                  <div style={{
                    backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '4px',
                    border: '1px solid #dee2e6', maxHeight: '150px', overflowY: 'auto'
                  }}>
                    <pre style={{ 
                      margin: 0, fontFamily: 'Arial, sans-serif', fontSize: '0.9rem', 
                      lineHeight: '1.4', whiteSpace: 'pre-wrap', color: '#495057' 
                    }}>
                      {text.content}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default FixedTexts;