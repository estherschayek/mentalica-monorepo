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

const ChatBotInitializes = () => {
  const [chatBotInitializes, setChatBotInitializes] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    organizationName: '',
    userDeclaration: '',
    introduction: '',
    anonymousExplanation: '',
    birthExplanation: '',
    genderExplanation: '',
    languageExplanation: '',
    isKnownClient: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchChatBotInitializes = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.CHAT_BOT_INITIALIZES, navigate);
      setChatBotInitializes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const data = await apiService.getAll(API_ENDPOINTS.ORGANIZATIONS, navigate);
      setOrganizations(data);
    } catch (err) {
      console.error('Error fetching organizations:', err);
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.organizationName) {
      errors.organizationName = 'ארגון נדרש';
    }
    
    if (!formData.userDeclaration.trim()) {
      errors.userDeclaration = 'הצהרת משתמש נדרשת';
    } else if (formData.userDeclaration.trim().length < 10) {
      errors.userDeclaration = 'הצהרת משתמש חייבת להכיל לפחות 10 תווים';
    }
    
    if (!formData.introduction.trim()) {
      errors.introduction = 'הקדמה נדרשת';
    } else if (formData.introduction.trim().length < 10) {
      errors.introduction = 'הקדמה חייבת להכיל לפחות 10 תווים';
    }

    if (!formData.anonymousExplanation.trim()) {
      errors.anonymousExplanation = 'הסבר אנונימיות נדרש';
    } else if (formData.anonymousExplanation.trim().length < 10) {
      errors.anonymousExplanation = 'הסבר אנונימיות חייב להכיל לפחות 10 תווים';
    }

    if (!formData.birthExplanation.trim()) {
      errors.birthExplanation = 'הסבר תאריך לידה נדרש';
    } else if (formData.birthExplanation.trim().length < 10) {
      errors.birthExplanation = 'הסבר תאריך לידה חייב להכיל לפחות 10 תווים';
    }

    if (!formData.genderExplanation.trim()) {
      errors.genderExplanation = 'הסבר מגדר נדרש';
    } else if (formData.genderExplanation.trim().length < 10) {
      errors.genderExplanation = 'הסבר מגדר חייב להכיל לפחות 10 תווים';
    }

    if (!formData.languageExplanation.trim()) {
      errors.languageExplanation = 'הסבר שפה נדרש';
    } else if (formData.languageExplanation.trim().length < 10) {
      errors.languageExplanation = 'הסבר שפה חייב להכיל לפחות 10 תווים';
    }

    if(!formData.isKnownClient.trim()) {
      errors.isKnownClient = 'פתיחת שיחה ללקוח מוכר נדרש';
    } else if(formData.isKnownClient.trim().length<10){
      errors.isKnownClient = 'פתיחת שיחה ללקוח מוכר חייב להכיל לפחות 10 תווים';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      organizationName: '',
      userDeclaration: '',
      introduction: '',
      anonymousExplanation: '',
      birthExplanation: '',
      genderExplanation: '',
      languageExplanation: '',
      isKnownClient: ''
    });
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
        organizationName: formData.organizationName,
        userDeclaration: formData.userDeclaration.trim(),
        introduction: formData.introduction.trim(),
        anonymousExplanation: formData.anonymousExplanation.trim(),
        birthExplanation: formData.birthExplanation.trim(),
        genderExplanation: formData.genderExplanation.trim(),
        languageExplanation: formData.languageExplanation.trim(),
        isKnownClient: formData.isKnownClient.trim()
      };

      if (editing) {
        await apiService.update(API_ENDPOINTS.CHAT_BOT_INITIALIZES, editing._id, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - אתחול צ'אטבוט`);
      } else {
        await apiService.create(API_ENDPOINTS.CHAT_BOT_INITIALIZES, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - אתחול צ'אטבוט`);
      }

      resetForm();
      fetchChatBotInitializes();

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (chatBotInit) => {
    setFormData({
      organizationName: chatBotInit.organizationName?._id || chatBotInit.organizationName || '',
      userDeclaration: chatBotInit.userDeclaration || '',
      introduction: chatBotInit.introduction || '',
      anonymousExplanation: chatBotInit.anonymousExplanation || '',
      birthExplanation: chatBotInit.birthExplanation || '',
      genderExplanation: chatBotInit.genderExplanation || '',
      languageExplanation: chatBotInit.languageExplanation || '',
      isKnownClient: chatBotInit.isKnownClient || ''
    });
    setEditing(chatBotInit);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק אתחול צ\'אטבוט זה? פעולה זו אינה הפיכה.')) {
      return;
    }

    try {
      await apiService.delete(API_ENDPOINTS.CHAT_BOT_INITIALIZES, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} - אתחול צ'אטבוט`);
      fetchChatBotInitializes();
      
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
    fetchOrganizations();
    fetchChatBotInitializes();
  }, []);

  if (loading) return (
    <Layout>
      <LoadingSpinner message="טוען רשימת אתחולי צ'אטבוט ..." />
    </Layout>
  );

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול אתחולי צ'אטבוט</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchChatBotInitializes} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">{editing ? 'עריכת אתחול צ\'אטבוט' : 'הוספת אתחול צ\'אטבוט חדש'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">ארגון *</label>
                  <select 
                    name="organizationName" 
                    value={formData.organizationName} 
                    onChange={handleChange}
                    className={`form-select ${validationErrors.organizationName ? 'form-input--error' : ''}`}
                    placeholder="בחר ארגון" 
                    disabled={submitting}
                    required 
                  >
                    <option value="">בחר ארגון</option>
                    {organizations.map(org => (
                      <option key={org._id} value={org._id}>{org.nameHeb}</option>
                    ))}
                  </select>
                  {validationErrors.organizationName && (
                    <span className="form-error">{validationErrors.organizationName}</span>
                  )}
                </div>
                
                <div className="form-group form-group--full">
                  <label className="form-label">הצהרת משתמש *</label>
                  <textarea 
                    name="userDeclaration" 
                    value={formData.userDeclaration} 
                    onChange={handleChange}
                    className={`form-input form-input--textarea ${validationErrors.userDeclaration ? 'form-input--error' : ''}`}
                    placeholder="הכנס הצהרת משתמש" 
                    disabled={submitting}
                    rows="3"
                    required 
                  />
                  {validationErrors.userDeclaration && (
                    <span className="form-error">{validationErrors.userDeclaration}</span>
                  )}
                </div>
                
                <div className="form-group form-group--full">
                  <label className="form-label">הקדמה *</label>
                  <textarea 
                    name="introduction" 
                    value={formData.introduction} 
                    onChange={handleChange}
                    className={`form-input form-input--textarea ${validationErrors.introduction ? 'form-input--error' : ''}`}
                    placeholder="הכנס הקדמה" 
                    disabled={submitting}
                    rows="3"
                    required 
                  />
                  {validationErrors.introduction && (
                    <span className="form-error">{validationErrors.introduction}</span>
                  )}
                </div>
                
                <div className="form-group form-group--full">
                  <label className="form-label">הסבר אנונימיות *</label>
                  <textarea 
                    name="anonymousExplanation" 
                    value={formData.anonymousExplanation} 
                    onChange={handleChange}
                    className={`form-input form-input--textarea ${validationErrors.anonymousExplanation ? 'form-input--error' : ''}`}
                    placeholder="הכנס הסבר אנונימיות" 
                    disabled={submitting}
                    rows="3"
                    required 
                  />
                  {validationErrors.anonymousExplanation && (
                    <span className="form-error">{validationErrors.anonymousExplanation}</span>
                  )}
                </div>
                
                <div className="form-group form-group--full">
                  <label className="form-label">הסבר תאריך לידה *</label>
                  <textarea 
                    name="birthExplanation" 
                    value={formData.birthExplanation} 
                    onChange={handleChange}
                    className={`form-input form-input--textarea ${validationErrors.birthExplanation ? 'form-input--error' : ''}`}
                    placeholder="הכנס הסבר תאריך לידה" 
                    disabled={submitting}
                    rows="3"
                    required 
                  />
                  {validationErrors.birthExplanation && (
                    <span className="form-error">{validationErrors.birthExplanation}</span>
                  )}
                </div>
                
                <div className="form-group form-group--full">
                  <label className="form-label">הסבר מגדר *</label>
                  <textarea 
                    name="genderExplanation" 
                    value={formData.genderExplanation} 
                    onChange={handleChange}
                    className={`form-input form-input--textarea ${validationErrors.genderExplanation ? 'form-input--error' : ''}`}
                    placeholder="הכנס הסבר מגדר" 
                    disabled={submitting}
                    rows="3"
                    required 
                  />
                  {validationErrors.genderExplanation && (
                    <span className="form-error">{validationErrors.genderExplanation}</span>
                  )}
                </div>
                
                <div className="form-group form-group--full">
                  <label className="form-label">הסבר שפה *</label>
                  <textarea 
                    name="languageExplanation" 
                    value={formData.languageExplanation} 
                    onChange={handleChange}
                    className={`form-input form-input--textarea ${validationErrors.languageExplanation ? 'form-input--error' : ''}`}
                    placeholder="הכנס הסבר שפה" 
                    disabled={submitting}
                    rows="3"
                    required 
                  />
                  {validationErrors.languageExplanation && (
                    <span className="form-error">{validationErrors.languageExplanation}</span>
                  )}
                </div>

                <div className="form-group form-group--full">
                  <label className="form-label">פתיחת שיחה ללקוח מוכר *</label>
                  <textarea 
                    name="isKnownClient" 
                    value={formData.isKnownClient} 
                    onChange={handleChange}
                    className={`form-input form-input--textarea ${validationErrors.isKnownClient ? 'form-input--error' : ''}`}
                    placeholder="הכנס פתיחת שיחה ללקוח מוכר" 
                    disabled={submitting}
                    rows="3"
                    required 
                  />
                  {validationErrors.isKnownClient && (
                    <span className="form-error">{validationErrors.isKnownClient}</span>
                  )}
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? 'עדכון אתחול' : 'הוסף אתחול צ\'אטבוט')}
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
              <h2 className="table-title">רשימת אתחולי צ'אטבוט ({chatBotInitializes.length})</h2>
            </header>
            
            {chatBotInitializes.length === 0 ? (
              <EmptyState 
                icon="🤖"
                title="לא נמצאו אתחולי צ'אטבוט במערכת"
                description="הוסף אתחול צ'אטבוט ראשון באמצעות הטופס למעלה"
                action={
                  <button 
                    className="btn btn--primary" 
                    onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                  >
                    הוסף אתחול צ'אטבוט
                  </button>
                }
              />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead className="table-head">
                    <tr>
                      <th className="table-cell table-cell--head">ארגון</th>
                      <th className="table-cell table-cell--head">הצהרת משתמש</th>
                      <th className="table-cell table-cell--head">הקדמה</th>
                      <th className="table-cell table-cell--head">הסבר אנונימיות</th>
                      <th className="table-cell table-cell--head">הסבר תאריך לידה</th>
                      <th className="table-cell table-cell--head">הסבר מגדר</th>
                      <th className="table-cell table-cell--head">הסבר שפה</th>
                      <th className="table-cell table-cell--head">פתיחת שיחה ללקוח מוכר</th>
                      <th className="table-cell table-cell--head">תאריך יצירה</th>
                      <th className="table-cell table-cell--head">תאריך עדכון אחרון</th>
                      <th className="table-cell table-cell--head table-cell--center">פעולות</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chatBotInitializes.map((init) => (
                      <tr key={init._id} className="table-row">
                        <td className="table-cell">
                          {init.organizationName?.nameHeb || init.organizationName || 'לא צוין'}
                        </td>
                        <td className="table-cell">
                          {init.userDeclaration?.substring(0, 150)}
                          {init.userDeclaration?.length > 150 ? '...' : ''}
                        </td>
                        <td className="table-cell">
                          {init.introduction?.substring(0, 150)}
                          {init.introduction?.length > 150 ? '...' : ''}
                        </td>
                        <td className="table-cell">
                          {init.anonymousExplanation?.substring(0, 150)}
                          {init.anonymousExplanation?.length > 150 ? '...' : ''}
                        </td>
                        <td className="table-cell">
                          {init.birthExplanation?.substring(0, 150)}
                          {init.birthExplanation?.length > 150 ? '...' : ''}
                        </td>
                        <td className="table-cell">
                          {init.genderExplanation?.substring(0, 150)}
                          {init.genderExplanation?.length > 150 ? '...' : ''}
                        </td>
                        <td className="table-cell">
                          {init.languageExplanation?.substring(0, 150)}
                          {init.languageExplanation?.length > 150 ? '...' : ''}
                        </td>
                        <td className="table-cell">
                          {init.isKnownClient?.substring(0, 150)}
                          {init.isKnownClient?.length > 150 ? '...' : ''}
                        </td>
                        <td className="table-cell">
                          {new Date(init.createdAt).toLocaleString("he-IL")}
                        </td>
                        <td className="table-cell">
                          {new Date(init.updatedAt).toLocaleString("he-IL")}
                        </td>
                        <td className="table-cell table-cell--center">
                          <div className="table-actions">
                            <button
                              onClick={() => handleEdit(init)}
                              className="btn btn--small btn--warning"
                              title="ערוך אתחול צ'אטבוט"
                            >
                              ערוך
                            </button>
                            <button
                              onClick={() => handleDelete(init._id)}
                              className="btn btn--small btn--danger"
                              title="מחק אתחול צ'אטבוט"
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

export default ChatBotInitializes;

