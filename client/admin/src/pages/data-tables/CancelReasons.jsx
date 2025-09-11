import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessMessage from '../../components/common/SuccessMessage';
import EmptyState from '../../components/common/EmptyState';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { SUCCESS_MESSAGES } from '../../utils/constants';

const CancelReasons = () => {
  const [cancelReasons, setCancelReasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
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

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code.trim()) {
      errors.code = 'קוד סיבה נדרש';
    } else if (formData.code.length < 2) {
      errors.code = 'קוד חייב להכיל לפחות 2 תווים';
    }
    
    if (!formData.reason.trim()) {
      errors.reason = 'תיאור הסיבה נדרש';
    } else if (formData.reason.length < 3) {
      errors.reason = 'תיאור חייב להכיל לפחות 3 תווים';
    }

    if (cancelReasons.some(item => item.code === formData.code.trim())) {
      errors.code = 'קוד זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({ code: '', reason: '' });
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
        code: formData.code.trim(),
        reason: formData.reason.trim()
      };

      await apiService.create(API_ENDPOINTS.CANCEL_REASONS, trimmedData, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - סיבת ביטול`);
      resetForm();
      fetchCancelReasons();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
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

  useEffect(() => {
    fetchCancelReasons();
  }, []);

  if (loading) return (
    <Layout>
      <LoadingSpinner message="טוען רשימת סיבות ביטול..." />
    </Layout>
  );

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול סיבות ביטול שיחות</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchCancelReasons} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">הוספת סיבת ביטול חדשה</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid form-grid--simple">
                <div className="form-group">
                  <label className="form-label">קוד סיבה *</label>
                  <input 
                    type="text" 
                    name="code" 
                    value={formData.code} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.code ? 'form-input--error' : ''}`}
                    placeholder="USER_NO_SHOW, TECH_ISSUE..." 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.code && (
                    <span className="form-error">{validationErrors.code}</span>
                  )}
                </div>
                
                <div className="form-group">
                  <label className="form-label">תיאור הסיבה *</label>
                  <input 
                    type="text" 
                    name="reason" 
                    value={formData.reason} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.reason ? 'form-input--error' : ''}`}
                    placeholder="הצד השני לא הופיע לשיחה" 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.reason && (
                    <span className="form-error">{validationErrors.reason}</span>
                  )}
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn--primary"
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : 'הוסף סיבת ביטול'}
                </button>
                
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn--secondary"
                  disabled={submitting}
                >
                  נקה טופס
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="table-section">
          <div className="table-container">
            <header className="table-header">
              <h2 className="table-title">רשימת סיבות ביטול ({cancelReasons.length})</h2>
            </header>
            
            {cancelReasons.length === 0 ? (
              <EmptyState 
                icon="❌"
                title="לא נמצאו סיבות ביטול במערכת"
                description="הוסף סיבת ביטול ראשונה באמצעות הטופס למעלה"
                action={
                  <button 
                    className="btn btn--primary" 
                    onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                  >
                    הוסף סיבת ביטול
                  </button>
                }
              />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead className="table-head">
                    <tr>
                      <th className="table-cell table-cell--head">קוד</th>
                      <th className="table-cell table-cell--head">תיאור הסיבה</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cancelReasons.map((reason) => (
                      <tr key={reason._id} className="table-row">
                        <td className="table-cell table-cell--code">{reason.code}</td>
                        <td className="table-cell">{reason.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default CancelReasons;