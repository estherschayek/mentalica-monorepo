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
import { SUCCESS_MESSAGES, DEFAULT_GENDERS } from '../../utils/constants';

const OrgUsers = () => {
  const [orgUsers, setOrgUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [genders, setGenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    isOrgUser: false,
    orgCode: '',
    firstName: '',
    lastName: '',
    nickname: '',
    gender: '',
    birthYear: '',
    description: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  
  // Pagination and search
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOrg, setFilterOrg] = useState('');
  
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const [usersData, orgsData, gendersData] = await Promise.all([
        apiService.getAll(API_ENDPOINTS.ORG_USERS, navigate),
        apiService.getAll(API_ENDPOINTS.ORGANIZATIONS, navigate),
        apiService.getAll(API_ENDPOINTS.GENDERS, navigate).catch(() => DEFAULT_GENDERS)
      ]);
      
      setOrgUsers(usersData);
      setOrganizations(orgsData);
      setGenders(gendersData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code.trim()) {
      errors.code = 'קוד משתמש נדרש';
    } else if (formData.code.length < 3) {
      errors.code = 'קוד חייב להכיל לפחות 3 תווים';
    }
    
    if (!formData.firstName.trim()) {
      errors.firstName = 'שם פרטי נדרש';
    } else if (formData.firstName.length < 2) {
      errors.firstName = 'שם פרטי חייב להכיל לפחות 2 תווים';
    }
    
    if (!formData.lastName.trim()) {
      errors.lastName = 'שם משפחה נדרש';
    } else if (formData.lastName.length < 2) {
      errors.lastName = 'שם משפחה חייב להכיל לפחות 2 תווים';
    }

    if (formData.isOrgUser && !formData.orgCode) {
      errors.orgCode = 'יש לבחור ארגון למשתמש ארגוני';
    }

    if (formData.birthYear && (formData.birthYear < 1900 || formData.birthYear > new Date().getFullYear())) {
      errors.birthYear = 'שנת לידה לא תקינה';
    }

    // בדיקת קוד כפול
    if (!editing && orgUsers.some(item => item.code === formData.code.trim())) {
      errors.code = 'קוד זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      code: '', isOrgUser: false, orgCode: '', firstName: '', lastName: '',
      nickname: '', gender: '', birthYear: '', description: ''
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
        isOrgUser: formData.isOrgUser,
        orgCode: formData.isOrgUser ? formData.orgCode : '',
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        nickname: formData.nickname.trim() || '',
        gender: formData.gender || '',
        birthYear: formData.birthYear ? parseInt(formData.birthYear) : null,
        description: formData.description.trim() || ''
      };

      if (editing) {
        await apiService.update(API_ENDPOINTS.ORG_USERS, editing._id, dataToSend, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - משתמש ארגוני`);
      } else {
        await apiService.create(API_ENDPOINTS.ORG_USERS, dataToSend, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - משתמש ארגוני`);
      }
      
      resetForm();
      fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (user) => {
    setFormData({
      code: user.code,
      isOrgUser: user.isOrgUser || false,
      orgCode: user.orgCode || '',
      firstName: user.firstName,
      lastName: user.lastName,
      nickname: user.nickname || '',
      gender: user.gender || '',
      birthYear: user.birthYear || '',
      description: user.description || ''
    });
    setEditing(user);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק משתמש זה?')) return;

    try {
      await apiService.delete(API_ENDPOINTS.ORG_USERS, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} - משתמש ארגוני`);
      fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // איפוס ארגון כשמשנים מארגוני לרגיל
    if (name === 'isOrgUser' && !checked) {
      setFormData(prev => ({
        ...prev,
        orgCode: ''
      }));
    }
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const getOrgName = (orgCode) => {
    const org = organizations.find(o => o.code === orgCode);
    return org ? org.nameHeb : orgCode;
  };

  const getGenderName = (genderCode) => {
    const gender = genders.find(g => g.code === genderCode);
    return gender ? gender.name : genderCode;
  };

  // סינון וחיפוש
  const filteredUsers = orgUsers.filter(user => {
    const matchesSearch = 
      user.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.nickname && user.nickname.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesOrg = !filterOrg || user.orgCode === filterOrg;
    
    return matchesSearch && matchesOrg;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterOrg]);

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <Layout><LoadingSpinner message="טוען נתוני משתמשים ארגוניים..." /></Layout>;
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול משתמשים ארגוניים</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchData} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">
              {editing ? 'עריכת משתמש ארגוני' : 'הוספת משתמש ארגוני חדש'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">קוד משתמש *</label>
                  <input 
                    type="text" 
                    name="code" 
                    value={formData.code} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.code ? 'form-input--error' : ''}`}
                    placeholder="קוד ייחודי למשתמש" 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.code && (
                    <span className="form-error">{validationErrors.code}</span>
                  )}
                </div>

                <div className="form-group">
                  <div className="checkbox-group">
                    <input 
                      type="checkbox" 
                      name="isOrgUser" 
                      checked={formData.isOrgUser} 
                      onChange={handleChange}
                      className="form-checkbox"
                      disabled={submitting}
                    />
                    <label className="form-label">משתמש ארגוני</label>
                  </div>
                </div>

                {formData.isOrgUser && (
                  <div className="form-group">
                    <label className="form-label">ארגון *</label>
                    <select 
                      name="orgCode" 
                      value={formData.orgCode} 
                      onChange={handleChange}
                      className={`form-select ${validationErrors.orgCode ? 'form-input--error' : ''}`}
                      disabled={submitting}
                      required={formData.isOrgUser}
                    >
                      <option value="">בחר ארגון</option>
                      {organizations.map(org => (
                        <option key={org.code} value={org.code}>{org.nameHeb}</option>
                      ))}
                    </select>
                    {validationErrors.orgCode && (
                      <span className="form-error">{validationErrors.orgCode}</span>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">שם פרטי *</label>
                  <input 
                    type="text" 
                    name="firstName" 
                    value={formData.firstName} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.firstName ? 'form-input--error' : ''}`}
                    placeholder="שם פרטי" 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.firstName && (
                    <span className="form-error">{validationErrors.firstName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">שם משפחה *</label>
                  <input 
                    type="text" 
                    name="lastName" 
                    value={formData.lastName} 
                    onChange={handleChange}
                    className={`form-input ${validationErrors.lastName ? 'form-input--error' : ''}`}
                    placeholder="שם משפחה" 
                    disabled={submitting}
                    required 
                  />
                  {validationErrors.lastName && (
                    <span className="form-error">{validationErrors.lastName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">כינוי</label>
                  <input 
                    type="text" 
                    name="nickname" 
                    value={formData.nickname} 
                    onChange={handleChange}
                    className="form-input"
                    placeholder="כינוי" 
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">מגדר</label>
                  <select 
                    name="gender" 
                    value={formData.gender} 
                    onChange={handleChange}
                    className="form-select"
                    disabled={submitting}
                  >
                    <option value="">בחר מגדר</option>
                    {genders.map(gender => (
                      <option key={gender.code} value={gender.code}>{gender.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">שנת לידה</label>
                  <input 
                    type="number" 
                    name="birthYear" 
                    value={formData.birthYear} 
                    onChange={handleChange}
                    min="1900" 
                    max={new Date().getFullYear()}
                    className={`form-input ${validationErrors.birthYear ? 'form-input--error' : ''}`}
                    placeholder="1990" 
                    disabled={submitting}
                  />
                  {validationErrors.birthYear && (
                    <span className="form-error">{validationErrors.birthYear}</span>
                  )}
                </div>

                <div className="form-group form-group--full-width">
                  <label className="form-label">תיאור</label>
                  <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange}
                    rows="3" 
                    className="form-textarea"
                    placeholder="תיאור נוסף על המשתמש" 
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? 'עדכן משתמש' : 'הוסף משתמש')}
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
              <h2 className="table-title">רשימת משתמשים ארגוניים ({filteredUsers.length} מתוך {orgUsers.length})</h2>
              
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
                
                <div className="filter-group">
                  <select
                    value={filterOrg}
                    onChange={(e) => setFilterOrg(e.target.value)}
                    className="form-select form-select--small"
                  >
                    <option value="">כל הארגונים</option>
                    {organizations.map(org => (
                      <option key={org.code} value={org.code}>{org.nameHeb}</option>
                    ))}
                  </select>
                </div>
              </div>
            </header>
            
            {filteredUsers.length === 0 ? (
              searchTerm || filterOrg ? (
                <EmptyState 
                  icon="🔍"
                  title="לא נמצאו תוצאות"
                  description={`לא נמצאו משתמשים ${searchTerm ? `המכילים "${searchTerm}"` : ''} ${filterOrg ? `בארגון "${getOrgName(filterOrg)}"` : ''}`}
                  action={
                    <button 
                      className="btn btn--secondary" 
                      onClick={() => {
                        setSearchTerm('');
                        setFilterOrg('');
                      }}
                    >
                      נקה סינונים
                    </button>
                  }
                />
              ) : (
                <EmptyState 
                  icon="👥"
                  title="לא נמצאו משתמשים ארגוניים במערכת"
                  description="הוסף משתמש ארגוני ראשון באמצעות הטופס למעלה"
                  action={
                    <button 
                      className="btn btn--primary" 
                      onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                    >
                      הוסף משתמש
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
                        <th className="table-cell table-cell--head">שם מלא</th>
                        <th className="table-cell table-cell--head">כינוי</th>
                        <th className="table-cell table-cell--head">ארגון</th>
                        <th className="table-cell table-cell--head">מגדר</th>
                        <th className="table-cell table-cell--head table-cell--center">שנת לידה</th>
                        <th className="table-cell table-cell--head table-cell--center">פעולות</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((user) => (
                        <tr key={user._id} className="table-row">
                          <td className="table-cell table-cell--code">{user.code}</td>
                          <td className="table-cell">{`${user.firstName} ${user.lastName}`}</td>
                          <td className="table-cell">{user.nickname || '-'}</td>
                          <td className="table-cell">{user.isOrgUser ? getOrgName(user.orgCode) : 'לא ארגוני'}</td>
                          <td className="table-cell">{user.gender ? getGenderName(user.gender) : '-'}</td>
                          <td className="table-cell table-cell--center">{user.birthYear || '-'}</td>
                          <td className="table-cell table-cell--center">
                            <div className="table-actions">
                              <button 
                                onClick={() => handleEdit(user)} 
                                className="btn btn--small btn--warning"
                                title="ערוך משתמש"
                              >
                                ערוך
                              </button>
                              <button 
                                onClick={() => handleDelete(user._id)} 
                                className="btn btn--small btn--danger"
                                title="מחק משתמש"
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
                    totalItems={filteredUsers.length}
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

export default OrgUsers;