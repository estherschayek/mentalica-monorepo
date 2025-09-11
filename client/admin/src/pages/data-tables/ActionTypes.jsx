import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessMessage from '../../components/common/SuccessMessage';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { ACTION_TYPES, ACTION_TYPES_LABELS, SUCCESS_MESSAGES } from '../../utils/constants';

const ActionTypes = () => {
  const [actionTypes, setActionTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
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

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code.trim()) {
      errors.code = 'קוד פעולה נדרש';
    } else if (formData.code.length < 2) {
      errors.code = 'קוד חייב להכיל לפחות 2 תווים';
    }
    
    if (!formData.name.trim()) {
      errors.name = 'שם הפעולה נדרש';
    } else if (formData.name.length < 3) {
      errors.name = 'שם חייב להכיל לפחות 3 תווים';
    }
    
    if (!formData.type) {
      errors.type = 'יש לבחור סוג פעולה';
    }

    // בדיקת קוד כפול (רק בעת יצירה חדשה)
    if (!editing && actionTypes.some(item => item.code === formData.code.trim())) {
      errors.code = 'קוד זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      type: ''
    });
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
        code: formData.code.trim(),
        name: formData.name.trim(),
        type: formData.type
      };

      if (editing) {
        await apiService.update(API_ENDPOINTS.ACTION_TYPES, editing._id, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - סוג פעולה`);
      } else {
        await apiService.create(API_ENDPOINTS.ACTION_TYPES, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - סוג פעולה`);
      }
      
      resetForm();
      fetchActionTypes();
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (actionType) => {
    setFormData({
      code: actionType.code,
      name: actionType.name,
      type: actionType.type
    });
    setEditing(actionType);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    // גלילה לטופס
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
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
    
    // ניקוי שגיאת validation עבור השדה שנערך
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = actionTypes.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(actionTypes.length / itemsPerPage);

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
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול סוגי פעולות לנתב שיחות</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchActionTypes} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">
              {editing ? 'עריכת סוג פעולה' : 'הוספת סוג פעולה חדש'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">קוד פעולה *</label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.code ? 'form-input--error' : ''}`}
                    placeholder="הכנס קוד פעולה"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.code && (
                    <span className="form-error">{validationErrors.code}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">שם הפעולה *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.name ? 'form-input--error' : ''}`}
                    placeholder="שם הפעולה"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.name && (
                    <span className="form-error">{validationErrors.name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">סוג הפעולה *</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className={`form-select ${validationErrors.type ? 'form-input--error' : ''}`}
                    disabled={submitting}
                    required
                  >
                    <option value="">בחר סוג פעולה</option>
                    {Object.entries(ACTION_TYPES).map(([key, value]) => (
                      <option key={key} value={value}>
                        {ACTION_TYPES_LABELS[key] || value}
                      </option>
                    ))}
                  </select>
                  {validationErrors.type && (
                    <span className="form-error">{validationErrors.type}</span>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? 'עדכן פעולה' : 'הוסף פעולה')}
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
              <h2 className="table-title">רשימת סוגי פעולות ({actionTypes.length})</h2>
            </header>
            
            {actionTypes.length === 0 ? (
              <EmptyState 
                icon="⚙️"
                title="אין סוגי פעולות במערכת"
                description="הוסף סוג פעולה ראשון באמצעות הטופס למעלה"
                action={
                  <button 
                    className="btn btn--primary" 
                    onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                  >
                    הוסף סוג פעולה
                  </button>
                }
              />
            ) : (
              <>
                <div className="table-responsive">
                  <table className="data-table">
                    <thead className="table-head">
                      <tr>
                        <th className="table-cell table-cell--head">קוד</th>
                        <th className="table-cell table-cell--head">שם הפעולה</th>
                        <th className="table-cell table-cell--head">סוג</th>
                        <th className="table-cell table-cell--head">תיאור</th>
                        <th className="table-cell table-cell--head table-cell--center">פעולות</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((actionType) => (
                        <tr key={actionType._id} className="table-row">
                          <td className="table-cell table-cell--code">{actionType.code}</td>
                          <td className="table-cell">{actionType.name}</td>
                          <td className="table-cell">{actionType.type}</td>
                          <td className="table-cell">
                            {Object.keys(ACTION_TYPES_LABELS).find(key => ACTION_TYPES[key] === actionType.type) ? 
                              ACTION_TYPES_LABELS[Object.keys(ACTION_TYPES_LABELS).find(key => ACTION_TYPES[key] === actionType.type)] : 
                              actionType.type}
                          </td>
                          <td className="table-cell table-cell--center">
                            <div className="table-actions">
                              <button
                                onClick={() => handleEdit(actionType)}
                                className="btn btn--small btn--warning"
                                title="ערוך סוג פעולה"
                              >
                                ערוך
                              </button>
                              <button
                                onClick={() => handleDelete(actionType._id)}
                                className="btn btn--small btn--danger"
                                title="מחק סוג פעולה"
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

                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={itemsPerPage}
                    totalItems={actionTypes.length}
                  />
                )}
              </>
            )}
          </div>
        </section>

        <div className="form-info">
          <h3>סוגי הפעולות הזמינים:</h3>
          <div className="form-info-grid">
            {Object.entries(ACTION_TYPES_LABELS).map(([key, label]) => (
              <div key={key} className="form-info-item">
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