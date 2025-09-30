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
import { SUCCESS_MESSAGES } from '../../utils/constants';

const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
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
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  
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

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code.trim()) {
      errors.code = 'קוד ארגון נדרש';
    } else if (formData.code.length < 2) {
      errors.code = 'קוד חייב להכיל לפחות 2 תווים';
    }
    
    if (!formData.nameHeb.trim()) {
      errors.nameHeb = 'שם בעברית נדרש';
    } else if (formData.nameHeb.length < 2) {
      errors.nameHeb = 'שם חייב להכיל לפחות 2 תווים';
    }

    if (formData.membersRegistered < 0) {
      errors.membersRegistered = 'מספר חברים רשומים לא יכול להיות שלילי';
    }

    if (formData.membersInactiveYear < 0) {
      errors.membersInactiveYear = 'מספר חברים לא פעילים לא יכול להיות שלילי';
    }

    if (formData.lastActivity && new Date(formData.lastActivity) > new Date()) {
      errors.lastActivity = 'תאריך פעילות אחרונה לא יכול להיות בעתיד';
    }

    // בדיקת קוד כפול
    if (!editing && organizations.some(item => item.code === formData.code.trim())) {
      errors.code = 'קוד זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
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
      const dataToSend = {
        code: formData.code.trim(),
        nameHeb: formData.nameHeb.trim(),
        nameEng: formData.nameEng.trim() || '',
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
    } finally {
      setSubmitting(false);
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
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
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
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('he-IL');
  };

  // סינון וחיפוש
  const filteredOrganizations = organizations.filter(org => 
    org.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    org.nameHeb.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (org.nameEng && org.nameEng.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredOrganizations.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredOrganizations.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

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
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול ארגונים וקהילות</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchOrganizations} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">
              {editing ? 'עריכת ארגון' : 'הוספת ארגון חדש'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">קוד ארגון *</label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.code ? 'form-input--error' : ''}`}
                    placeholder="הכנס קוד ארגון"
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
                    placeholder="שם הארגון בעברית"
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
                    className="form-input"
                    placeholder="Organization name in English"
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">תאריך פעילות אחרונה</label>
                  <input
                    type="date"
                    name="lastActivity"
                    value={formData.lastActivity}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.lastActivity ? 'form-input--error' : ''}`}
                    disabled={submitting}
                    max={new Date().toISOString().split('T')[0]}
                  />
                  {validationErrors.lastActivity && (
                    <span className="form-error">{validationErrors.lastActivity}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">כמות משויכים שנרשמו</label>
                  <input
                    type="number"
                    name="membersRegistered"
                    value={formData.membersRegistered}
                    onChange={handleChange}
                    min="0"
                    className={`form-input ${validationErrors.membersRegistered ? 'form-input--error' : ''}`}
                    placeholder="0"
                    disabled={submitting}
                  />
                  {validationErrors.membersRegistered && (
                    <span className="form-error">{validationErrors.membersRegistered}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">כמות משויכים לא פעילים שנה+</label>
                  <input
                    type="number"
                    name="membersInactiveYear"
                    value={formData.membersInactiveYear}
                    onChange={handleChange}
                    min="0"
                    className={`form-input ${validationErrors.membersInactiveYear ? 'form-input--error' : ''}`}
                    placeholder="0"
                    disabled={submitting}
                  />
                  {validationErrors.membersInactiveYear && (
                    <span className="form-error">{validationErrors.membersInactiveYear}</span>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? 'עדכן ארגון' : 'הוסף ארגון')}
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
              <h2 className="table-title">רשימת ארגונים ({filteredOrganizations.length} מתוך {organizations.length})</h2>
              
              <div className="table-filters">
                <div className="filter-group">
                  <input
                    type="text"
                    placeholder="חיפוש לפי קוד או שם..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-input form-input--small"
                  />
                </div>
              </div>
            </header>
            
            {filteredOrganizations.length === 0 ? (
              searchTerm ? (
                <EmptyState 
                  icon="🔍"
                  title="לא נמצאו תוצאות"
                  description={`לא נמצאו ארגונים המכילים "${searchTerm}"`}
                  action={
                    <button 
                      className="btn btn--secondary" 
                      onClick={() => setSearchTerm('')}
                    >
                      נקה חיפוש
                    </button>
                  }
                />
              ) : (
                <EmptyState 
                  icon="🏢"
                  title="אין ארגונים במערכת"
                  description="הוסף ארגון ראשון באמצעות הטופס למעלה"
                  action={
                    <button 
                      className="btn btn--primary" 
                      onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                    >
                      הוסף ארגון
                    </button>
                  }
                />
              )
            ) : (
              <>
                <div className="table-responsive">
                  <table className="data-table">
                    <thead className="table-head">
                      <tr>
                        <th className="table-cell table-cell--head">קוד</th>
                        <th className="table-cell table-cell--head">שם בעברית</th>
                        <th className="table-cell table-cell--head">שם באנגלית</th>
                        <th className="table-cell table-cell--head">פעילות אחרונה</th>
                        <th className="table-cell table-cell--head table-cell--center">משויכים</th>
                        <th className="table-cell table-cell--head table-cell--center">לא פעילים</th>
                        <th className="table-cell table-cell--head table-cell--center">פעולות</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((org) => (
                        <tr key={org._id} className="table-row">
                          <td className="table-cell table-cell--code">{org.code}</td>
                          <td className="table-cell">{org.nameHeb}</td>
                          <td className="table-cell">{org.nameEng || '-'}</td>
                          <td className="table-cell">{formatDate(org.lastActivity)}</td>
                          <td className="table-cell table-cell--center table-cell--number">{org.membersRegistered || 0}</td>
                          <td className="table-cell table-cell--center table-cell--number">{org.membersInactiveYear || 0}</td>
                          <td className="table-cell table-cell--center">
                            <div className="table-actions">
                              <button
                                onClick={() => handleEdit(org)}
                                className="btn btn--small btn--warning"
                                title="ערוך ארגון"
                              >
                                ערוך
                              </button>
                              <button
                                onClick={() => handleDelete(org._id)}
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

                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={itemsPerPage}
                    totalItems={filteredOrganizations.length}
                  />
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Organizations;