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

const Needs = () => {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [formData, setFormData] = useState({
    code: '',
    nameHeb: '',
    nameEng: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchNeeds = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.NEEDS, navigate);
      setNeeds(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code.trim()) {
      errors.code = 'קוד צורך נדרש';
    } else if (formData.code.length < 2) {
      errors.code = 'קוד חייב להכיל לפחות 2 תווים';
    }
    
    if (!formData.nameHeb.trim()) {
      errors.nameHeb = 'שם בעברית נדרש';
    } else if (formData.nameHeb.length < 2) {
      errors.nameHeb = 'שם חייב להכיל לפחות 2 תווים';
    }
 

    if (needs.some(item => item.code === formData.code.trim())) {
      errors.code = 'קוד זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({ code: '', nameHeb: '', nameEng: '' });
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
        nameHeb: formData.nameHeb.trim(),
        nameEng: formData.nameEng.trim()
      };

      await apiService.create(API_ENDPOINTS.NEEDS, trimmedData, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.CREATED}- צורך `);
      resetForm();
      fetchNeeds();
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
    fetchNeeds();
  }, []);

  if (loading) return (
    <Layout>
      <LoadingSpinner message="טוען רשימת צרכים ..." />
    </Layout>
  );

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול צרכי המערכת</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchNeeds} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">הוספת צורך חדשה</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">קוד צורך *</label>
                  <input 
                    type="text" 
                    name="code" 
                    value={formData.code} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.code ? 'form-input--error' : ''}`}
                    placeholder="הכנס קוד צורך" 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.code && (
                    <span className="form-error">{validationErrors.code}</span>
                  )}
                </div>
                
                <div className="form-group">
                  <label className="form-label">שם בעברית *</label>
                  <input 
                    type="text" 
                    name="nameHeb" 
                    value={formData.nameHeb} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.nameHeb ? 'form-input--error' : ''}`}
                    placeholder="צורך בעברית" 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.nameHeb && (
                    <span className="form-error">{validationErrors.nameHeb}</span>
                  )}
                </div>
                
                <div className="form-group">
                  <label className="form-label">שם באנגלית</label>
                  <input 
                    type="text" 
                    name="nameEng" 
                    value={formData.nameEng} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.nameEng ? 'form-input--error' : ''}`}
                    placeholder="Need in English" 
                    disabled={submitting}
                   
                  />
                  {validationErrors.nameEng && (
                    <span className="form-error">{validationErrors.nameEng}</span>
                  )}
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn--primary"
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : 'הוסף צורך'}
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
              <h2 className="table-title"> רשימת צרכים({needs.length})</h2>
            </header>
            
            {needs.length === 0 ? (
              <EmptyState 
                icon="🌐"
                title="לא נמצאו צרכים במערכת"
                description="הוסף צורך ראשוני באמצעות הטופס למעלה"
                action={
                  <button 
                    className="btn btn--primary" 
                    onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                  >
                    הוסף צורך
                  </button>
                }
              />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead className="table-head">
                    <tr>
                      <th className="table-cell table-cell--head">קוד</th>
                      <th className="table-cell table-cell--head">שם בעברית</th>
                      <th className="table-cell table-cell--head">שם באנגלית</th>
                    </tr>
                  </thead>
                  <tbody>
                    {needs.map((need) => (
                      <tr key={need._id} className="table-row">
                        <td className="table-cell table-cell--code">{need.code}</td>
                        <td className="table-cell">{need.nameHeb}</td>
                        <td className="table-cell">{need.nameEng}</td>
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

export default Needs;