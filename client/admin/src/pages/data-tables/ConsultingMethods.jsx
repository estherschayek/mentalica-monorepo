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

const ConsultingMethods = () => {
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    nameHeb: '',
    nameEng: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchConsultingMethods = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.CONSULTING_METHOD, navigate);
      setMethods(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code.trim()) {
      errors.code = 'קוד שיטת יעוץ נדרש';
    } else if (formData.code.length < 2) {
      errors.code = 'קוד חייב להכיל לפחות 2 תווים';
    }
    
    if (!formData.nameHeb.trim()) {
      errors.nameHeb = 'שם בעברית נדרש';
    } else if (formData.nameHeb.length < 2) {
      errors.nameHeb = 'שם חייב להכיל לפחות 2 תווים';
    }
 

    if (methods.some(item => item.code === formData.code.trim())) {
      errors.code = 'קוד זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({ code: '', nameHeb: '', nameEng: '' });
    setValidationErrors({});
    setEditing(null);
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

      if (editing) {
        await apiService.update(API_ENDPOINTS.CONSULTING_METHOD, editing._id, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - שיטת יעוץ`);
      } else {
      await apiService.create(API_ENDPOINTS.CONSULTING_METHOD, trimmedData, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - שיטת יעוץ`);
      }

      resetForm();
      fetchConsultingMethods();

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (consulMethod) => {
    setFormData({
      code: consulMethod.code,
      nameHeb: consulMethod.nameHeb,
      nameEng: consulMethod.nameEng || '',
    });
    setEditing(consulMethod);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק שיטת יעוץ זו? פעולה זו אינה הפיכה.')) {
      return;
    }

    try {
      await apiService.delete(API_ENDPOINTS.CONSULTING_METHOD, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} -שיטת יעוץ `);
      fetchConsultingMethods();
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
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
    fetchConsultingMethods();
  }, []);

  if (loading) return (
    <Layout>
      <LoadingSpinner message="טוען רשימת שיטות יעוץ ..." />
    </Layout>
  );

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול שיטות יעוץ המערכת</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchConsultingMethods} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">{editing ? 'עריכת שיטת יעוץ' : 'הוספת שיטת יעוץ חדש'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">קוד שיטת יעוץ *</label>
                  <input 
                    type="text" 
                    name="code" 
                    value={formData.code} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.code ? 'form-input--error' : ''}`}
                    placeholder="הכנס קוד שיטה" 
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
                    placeholder="עברית" 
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
                    placeholder="Hebrew" 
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
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? 'עדכון שיטה' : 'הוסף שיטת יעוץ')}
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
              <h2 className="table-title"> רשימת שיטות יעוץ({methods.length})</h2>
            </header>
            
            {methods.length === 0 ? (
              <EmptyState 
                icon="🌐"
                title="לא נמצאו שיטות יעוץ במערכת"
                description="הוסף שיטת יעוץ ראשונה באמצעות הטופס למעלה"
                action={
                  <button 
                    className="btn btn--primary" 
                    onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                  >
                    הוסף שיטת יעוץ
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
                      <th className="table-cell table-cell--head table-cell--center">פעולות</th>
                    </tr>
                  </thead>
                  <tbody>
                    {methods.map((meth) => (
                      <tr key={meth._id} className="table-row">
                        <td className="table-cell table-cell--code">{meth.code}</td>
                        <td className="table-cell">{meth.nameHeb}</td>
                        <td className="table-cell">{meth.nameEng}</td>
                        <td className="table-cell table-cell--center">
                            <div className="table-actions">
                              <button
                                onClick={() => handleEdit(meth)}
                                className="btn btn--small btn--warning"
                                title="ערוך ארגון"
                              >
                                ערוך
                              </button>
                              <button
                                onClick={() => handleDelete(meth._id)}
                                className="btn btn--small btn--danger"
                                title="מחק ארגון"
                              >
                                 מחק  
                              </button>
                            </div>
                          </td>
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

export default ConsultingMethods;