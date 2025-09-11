import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessMessage from '../../components/common/SuccessMessage';
import EmptyState from '../../components/common/EmptyState';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { SUCCESS_MESSAGES, FIXED_TEXT_TYPES, FIXED_TEXT_LABELS } from '../../utils/constants';

const FixedTexts = () => {
  const [fixedTexts, setFixedTexts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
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

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code) {
      errors.code = 'יש לבחור סוג טקסט';
    }
    
    if (!formData.title.trim()) {
      errors.title = 'כותרת נדרשת';
    } else if (formData.title.length < 3) {
      errors.title = 'כותרת חייבת להכיל לפחות 3 תווים';
    }
    
    if (!formData.content.trim()) {
      errors.content = 'תוכן הטקסט נדרש';
    } else if (formData.content.length < 10) {
      errors.content = 'תוכן חייב להכיל לפחות 10 תווים';
    }

    // בדיקת קוד כפול (רק בעת יצירה חדשה)
    if (!editing && fixedTexts.some(item => item.code === formData.code)) {
      errors.code = 'טקסט עם קוד זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({ code: '', title: '', content: '' });
    setEditing(null);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setError('יש לתקן את השגיאות בטופס');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      const trimmedData = {
        code: formData.code,
        title: formData.title.trim(),
        content: formData.content.trim()
      };

      if (editing) {
        await apiService.update(API_ENDPOINTS.FIXED_TEXTS, editing._id, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - טקסט קבוע`);
      } else {
        await apiService.create(API_ENDPOINTS.FIXED_TEXTS, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - טקסט קבוע`);
      }
      
      resetForm();
      fetchFixedTexts();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (text) => {
    setFormData({
      code: text.code,
      title: text.title,
      content: text.content
    });
    setEditing(text);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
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
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול טקסטים קבועים במערכת</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchFixedTexts} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        {/* Info Section */}
        <div className="form-info">
          <h3>סוגי הטקסטים הקבועים:</h3>
          <div className="form-info-grid">
            {Object.entries(FIXED_TEXT_LABELS).map(([key, label]) => (
              <div key={key} className="form-info-item">
                • <strong>{key}:</strong> {label}
              </div>
            ))}
          </div>
        </div>

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">
              {editing ? 'עריכת טקסט קבוע' : 'הוספת טקסט קבוע חדש'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">קוד טקסט *</label>
                  <select 
                    name="code" 
                    value={formData.code} 
                    onChange={handleChange}
                    className={`form-select ${validationErrors.code ? 'form-input--error' : ''}`}
                    disabled={submitting}
                    required
                  >
                    <option value="">בחר סוג טקסט</option>
                    {Object.entries(FIXED_TEXT_TYPES).map(([key, value]) => (
                      <option key={key} value={value}>{FIXED_TEXT_LABELS[value] || value}</option>
                    ))}
                  </select>
                  {validationErrors.code && (
                    <span className="form-error">{validationErrors.code}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">כותרת *</label>
                  <input 
                    type="text" 
                    name="title" 
                    value={formData.title} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.title ? 'form-input--error' : ''}`}
                    placeholder="כותרת הטקסט" 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.title && (
                    <span className="form-error">{validationErrors.title}</span>
                  )}
                </div>
              </div>

              <div className="form-group form-group--full-width">
                <label className="form-label">תוכן הטקסט *</label>
                <textarea 
                  name="content" 
                  value={formData.content} 
                  onChange={handleChange}
                  rows="10" 
                  className={`form-textarea ${validationErrors.content ? 'form-input--error' : ''}`}
                  placeholder="התוכן המלא של הטקסט הקבוע..." 
                  disabled={submitting}
                  required 
                />
                {validationErrors.content && (
                  <span className="form-error">{validationErrors.content}</span>
                )}
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? 'עדכן טקסט' : 'הוסף טקסט')}
                </button>
                
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn--secondary"
                  disabled={submitting}
                >
                  {editing ? 'ביטול עריכה' : 'נקה טופס'}
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="table-section">
          <div className="table-container">
            <header className="table-header">
              <h2 className="table-title">רשימת טקסטים קבועים ({fixedTexts.length})</h2>
            </header>
            
            {fixedTexts.length === 0 ? (
              <EmptyState 
                icon="📝"
                title="לא נמצאו טקסטים קבועים במערכת"
                description="הוסף טקסט קבוע ראשון באמצעות הטופס למעלה"
                action={
                  <button 
                    className="btn btn--primary" 
                    onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                  >
                    הוסף טקסט קבוע
                  </button>
                }
              />
            ) : (
              <div className="text-cards-container">
                {fixedTexts.map((text) => (
                  <div key={text._id} className="text-card">
                    <div className="text-card__header">
                      <div className="text-card__info">
                        <h3 className="text-card__title">{text.title}</h3>
                        <div className="text-card__meta">
                          <strong>קוד:</strong> {text.code} | <strong>סוג:</strong> {getTextTypeLabel(text.code)}
                        </div>
                      </div>
                      <button 
                        onClick={() => handleEdit(text)} 
                        className="btn btn--small btn--warning"
                        title="ערוך טקסט"
                      >
                        ערוך
                      </button>
                    </div>
                    
                    <div className="text-card__content">
                      <pre className="text-preview">
                        {text.content}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default FixedTexts;