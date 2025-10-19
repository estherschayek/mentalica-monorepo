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
import { THERAPIST_SPECIALTIES, THERAPIST_SUB_SPECIALTIES, SUCCESS_MESSAGES } from '../../utils/constants';

const Therapists = () => {
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    organisation: '',
    education: '',
    yearsOfExperience: '',
    consultingMethod: '',
    languages: '',
    videoConsulting: false,
    fullSessionPrice: '',
    shortSessionPrice: '',
    licenseNumber: '',
    majorSpecialization: '',
    secondSpecialization: ''
    // code: '',
    // description: '',
    // mainSpecialty: '',
    // subSpecialty: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  
  // Pagination and search
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('');
  const [organizations, setOrganizations] = useState([]);
  const [languages, setLanguages] = useState([]);
  
  const navigate = useNavigate();

  const fetchTherapists = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.THERAPISTS, navigate);
      setTherapists(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    // const errors = {};
    
    // if (!formData.code.trim()) {
    //   errors.code = 'קוד מטפל נדרש';
    // } else if (formData.code.length < 3) {
    //   errors.code = 'קוד חייב להכיל לפחות 3 תווים';
    // }
    
    // if (!formData.description.trim()) {
    //   errors.description = 'תיאור המטפל נדרש';
    // } else if (formData.description.length < 5) {
    //   errors.description = 'תיאור חייב להכיל לפחות 5 תווים';
    // }
    
    // if (!formData.mainSpecialty) {
    //   errors.mainSpecialty = 'יש לבחור התמחות ראשית';
    // }

    const errors = {};

    if (!formData.fullName.trim()) errors.fullName = 'שם מלא נדרש';
    if (!formData.email.trim()) errors.email = 'מייל נדרש';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'כתובת מייל אינה תקינה';
    if (!formData.phone.trim()) errors.phone = 'טלפון נדרש';
    else if (!/^(?:\+972\d{8,9}|05\d{8})$/.test(formData.phone)) errors.phone = 'פורמט טלפון לא תקין';
    if (!formData.organisation.trim()) errors.organisation = 'ארגון נדרש';
    if (!formData.education.trim()) errors.education = 'השכלה נדרשת';
    if (!formData.yearsOfExperience) errors.yearsOfExperience = 'נדרש למלא שנות ניסיון';
    if (!formData.consultingMethod.trim()) errors.consultingMethod = 'שיטת ייעוץ נדרשת';
    if (!formData.languages.trim()) errors.languages = 'נדרשות שפות';
    if (!formData.fullSessionPrice) errors.fullSessionPrice = 'נדרש מחיר פגישה מלאה';
    if (!formData.shortSessionPrice) errors.shortSessionPrice = 'נדרש מחיר פגישה קצרה';
    if (!formData.licenseNumber.trim()) errors.licenseNumber = 'מספר רישיון נדרש';
    if (!formData.majorSpecialization.trim()) errors.majorSpecialization = 'התמחות ראשית נדרשת';
    if (!formData.secondSpecialization.trim()) errors.secondSpecialization = 'התמחות משנית נדרשת';
  

    // בדיקת קוד כפול (רק בעת יצירה חדשה)
    if (!editing && therapists.some(item => item.licenseNumber === formData.licenseNumber.trim())) {
      errors.licenseNumber = 'מספר רישיון זה כבר קיים במערכת';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({
    fullName: '',
    email: '',
    phone: '',
    organisation: '',
    education: '',
    yearsOfExperience: '',
    consultingMethod: '',
    languages: '',
    videoConsulting: false,
    fullSessionPrice: '',
    shortSessionPrice: '',
    licenseNumber: '',
    majorSpecialization: '',
    secondSpecialization: ''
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
        // code: formData.code.trim(),
        // description: formData.description.trim(),
        // mainSpecialty: formData.mainSpecialty,
        // subSpecialty: formData.subSpecialty || null
        ...formData,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        organisation: formData.organisation.trim(),
        education: formData.education.trim(),
        consultingMethod: formData.consultingMethod.trim(),
        languages: formData.languages.split(',').map(lang => lang.trim()),
        licenseNumber: formData.licenseNumber.trim(),
        majorSpecialization: formData.majorSpecialization.trim(),
        secondSpecialization: formData.secondSpecialization.trim(),
        yearsOfExperience: Number(formData.yearsOfExperience),
        fullSessionPrice: Number(formData.fullSessionPrice),
        shortSessionPrice: Number(formData.shortSessionPrice),
        videoConsulting: Boolean(formData.videoConsulting)
      };

      if (editing) {
        await apiService.update(API_ENDPOINTS.THERAPISTS, editing._id, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - מטפל`);
      } else {
        await apiService.create(API_ENDPOINTS.THERAPISTS, trimmedData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - מטפל`);
      }
      
      resetForm();
      fetchTherapists();
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (therapist) => {
    setFormData({
      // code: therapist.code,
      // description: therapist.description,
      // mainSpecialty: therapist.mainSpecialty,
      // subSpecialty: therapist.subSpecialty || ''
      fullName: therapist.fullName,
      email: therapist.email,
      phone: therapist.phone,
      organisation: therapist.organisation,
      education: therapist.education,
      yearsOfExperience: therapist.yearsOfExperience,
      consultingMethod: therapist.consultingMethod,
      languages: therapist.languages.join(', '),
      videoConsulting: false,
      fullSessionPrice: therapist.fullSessionPrice,
      shortSessionPrice: therapist.shortSessionPrice,
      licenseNumber: therapist.licenseNumber,
      majorSpecialization: therapist.majorSpecialization,
      secondSpecialization: therapist.secondSpecialization
    });
    setEditing(therapist);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    // גלילה לטופס
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק מטפל זה?')) {
      return;
    }

    try {
      await apiService.delete(API_ENDPOINTS.THERAPISTS, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} - מטפל`);
      fetchTherapists();
      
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
    
    // איפוס התמחות משנית כשמשנים ראשית
    if (name === 'majorSpecialization') {
      setFormData(prev => ({
        ...prev,
        secondSpecialization: ''
      }));
    }
    
    // ניקוי שגיאת validation
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const getSubSpecialtiesForMain = (majorSpecialization) => {
    const secondSpecialization = [];
    
    switch (majorSpecialization) {
      case THERAPIST_SPECIALTIES.PSYCHOLOGY:
        secondSpecialization.push(
          THERAPIST_SUB_SPECIALTIES.POST_TRAUMA,
          THERAPIST_SUB_SPECIALTIES.ANXIETY_DEPRESSION,
          THERAPIST_SUB_SPECIALTIES.LONELINESS,
          THERAPIST_SUB_SPECIALTIES.COUPLE_THERAPY,
          THERAPIST_SUB_SPECIALTIES.PARENTING,
          THERAPIST_SUB_SPECIALTIES.IDENTITY,
          THERAPIST_SUB_SPECIALTIES.HARASSMENT,
          THERAPIST_SUB_SPECIALTIES.EATING_DISORDERS,
          THERAPIST_SUB_SPECIALTIES.ADDICTIONS
        );
        break;
      case THERAPIST_SPECIALTIES.ALTERNATIVE_THERAPY:
        secondSpecialization.push(
          THERAPIST_SUB_SPECIALTIES.MINDFULNESS,
          THERAPIST_SUB_SPECIALTIES.NLP,
          THERAPIST_SUB_SPECIALTIES.LISTENING_SUPPORT
        );
        break;
      case THERAPIST_SPECIALTIES.NUTRITION_COUNSELING:
        secondSpecialization.push(
          THERAPIST_SUB_SPECIALTIES.RAMBAM_THEORY,
          THERAPIST_SUB_SPECIALTIES.VEGETARIANISM
        );
        break;
      case THERAPIST_SPECIALTIES.ORGANIZATIONAL_COUNSELING:
        secondSpecialization.push(
          THERAPIST_SUB_SPECIALTIES.GROUP_FACILITATION,
          THERAPIST_SUB_SPECIALTIES.ORG_COMMUNITY_COUNSELING,
          THERAPIST_SUB_SPECIALTIES.GROUP_RESILIENCE
        );
        break;
    }
    
    return secondSpecialization;
  };

  // סינון וחיפוש
  const filteredTherapists = therapists.filter(therapist => {
    const matchesSearch = 
      therapist.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      therapist.consultingMethod.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSpecialty = !filterSpecialty || therapist.majorSpecialization === filterSpecialty;
    
    return matchesSearch && matchesSpecialty;
  });

  // חישובי pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredTherapists.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTherapists.length / itemsPerPage);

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

  const fetchLanguages = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(API_ENDPOINTS.LANGUAGES, navigate);
      setLanguages(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // איפוס עמוד כשמשנים חיפוש או סינון
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterSpecialty]);

  useEffect(() => {
    fetchTherapists();
  }, []);

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    fetchLanguages();
  }, []);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="טוען רשימת מטפלים..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">ניהול מטפלים והתמחויות</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchTherapists} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">
              {editing ? 'עריכת מטפל' : 'הוספת מטפל חדש'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">קוד מטפל *</label>
                  <input
                    type="text"
                    name="code"
                    value={formData.licenseNumber}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.licenseNumber ? 'form-input--error' : ''}`}
                    placeholder="הכנס קוד מטפל"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.code && (
                    <span className="form-error">{validationErrors.licenseNumber}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">שם מלא</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.fullName ? 'form-input--error' : ''}`}
                    placeholder="שם מלא"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.fullName && (
                    <span className="form-error">{validationErrors.fullName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">כתובת מייל</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.email ? 'form-input--error' : ''}`}
                    placeholder="הכנס כתובת מייל"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.email && (
                    <span className="form-error">{validationErrors.email}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">מספר טלפון</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.phone ? 'form-input--error' : ''}`}
                    placeholder="הכנס מספר טלפון"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.phone && (
                    <span className="form-error">{validationErrors.phone}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">מספר שנות ניסיון</label>
                  <input
                    type="number"
                    name="yearsOfExperience"
                    value={formData.yearsOfExperience}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.yearsOfExperience ? 'form-input--error' : ''}`}
                    placeholder="מספר שנות ניסיון"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.yearsOfExperience && (
                    <span className="form-error">{validationErrors.yearsOfExperience}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">מחיר לשיחת יעוץ וידאו מלאה</label>
                  <input
                    type="text"
                    name="fullSessionPrice"
                    value={formData.fullSessionPrice}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.fullSessionPrice ? 'form-input--error' : ''}`}
                    placeholder="מחיר לשיחת יעוץ וידאו מלאה"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.fullSessionPrice && (
                    <span className="form-error">{validationErrors.fullSessionPrice}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">מחיר לשיחת יעוץ וידאו קצרה</label>
                  <input
                    type="text"
                    name="shortSessionPrice"
                    value={formData.shortSessionPrice}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.shortSessionPrice ? 'form-input--error' : ''}`}
                    placeholder="מחיר לשיחת יעוץ וידאו קצרה"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.shortSessionPrice && (
                    <span className="form-error">{validationErrors.shortSessionPrice}</span>
                  )}
                </div>

        

                <div className="form-group">
                  <label className="form-label">השכלה</label>
                  <input
                    type="text"
                    name="education"
                    value={formData.education}
                    onChange={handleChange}
                    className={`form-input ${validationErrors.education ? 'form-input--error' : ''}`}
                    placeholder= "הכנס השכלה"
                    disabled={submitting}
                    required
                  />
                  {validationErrors.education && (
                    <span className="form-error">{validationErrors.education}</span>
                  )}
                </div>

                
                <div className="form-group">
                  <label className="form-label">השתייכות לארגון</label>
                  <select
                    name="organisation"
                    value={formData.organisation}
                    onChange={handleChange}
                    className={`form-select ${validationErrors.organisation ? 'form-input--error' : ''}`}
                    disabled={submitting}
                    required
                  >
                    <option value="">בחר אירגון</option>
                    {organizations.map(org => (
                      <option key={org.code} value={org.nameHeb}>{org.nameHeb}</option>
                    ))}
                  </select>
                  {validationErrors.organisation && (
                    <span className="form-error">{validationErrors.organisation}</span>
                  )}
                </div>


                <div className="form-group">
                  <label className="form-label">שיטת יעוץ</label>
                  <select
                    name="בconsultingMethod"
                    value={formData.consultingMethod}
                    onChange={handleChange}
                    className={`form-select ${validationErrors.consultingMethod ? 'form-input--error' : ''}`}
                    disabled={submitting}
                    required
                  >
                    {/* <option value="">בחר שיטת יעוץ</option>
                    {Object.values(THERAPIST_SPECIALTIES).map(specialty => (
                      <option key={consulMeth} value={consulMeth}>{consulMeth}</option>
                    ))} */}
                  </select>
                  {validationErrors.consultingMethod && (
                    <span className="form-error">{validationErrors.consultingMethod}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">שפות</label>
                  <select
                    name="languages"
                    value={formData.languages}
                    onChange={handleChange}
                    className={`form-select ${validationErrors.languages ? 'form-input--error' : ''}`}
                    disabled={submitting}
                    required
                  >
                    <option value="">בחר שפות</option>
                    {languages.map(lang => (
                      <option key={lang.code} value={lang.nameHeb}>{lang.nameHeb}</option>
                    ))}
                  </select>
                  {validationErrors.languages && (
                    <span className="form-error">{validationErrors.languages}</span>
                  )}
                </div>

                <div className="form-group">
                   <label className="form-label">
                     <input
                      type="checkbox"
                      name="videoConsulting"
                      checked={formData.videoConsulting} // הערך כ־boolean
                      onChange={(e) =>
                        setFormData(prev => ({
                        ...prev,
                        videoConsulting: e.target.checked // true אם סימן, false אם לא
                      }))
                      }
                    disabled={submitting}
                    />
                      מאפשר ייעוץ וידאו
                   </label>
             {validationErrors.videoConsulting && (
             <span className="form-error">{validationErrors.videoConsulting}</span>
               )}
            </div>

                <div className="form-group">
                  <label className="form-label">התמחות ראשית *</label>
                  <select
                    name="majorSpecialization"
                    value={formData.majorSpecialization}
                    onChange={handleChange}
                    className={`form-select ${validationErrors.majorSpecialization ? 'form-input--error' : ''}`}
                    disabled={submitting}
                    required
                  >
                    <option value="">בחר התמחות ראשית</option>
                    {Object.values(THERAPIST_SPECIALTIES).map(specialty => (
                      <option key={specialty} value={specialty}>{specialty}</option>
                    ))}
                  </select>
                  {validationErrors.majorSpecialization && (
                    <span className="form-error">{validationErrors.majorSpecialization}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">התמחות משנית</label>
                  <select
                    name="secondSpecialization"
                    value={formData.secondSpecialization}
                    onChange={handleChange}
                    className="form-select"
                    disabled={!formData.secondSpecialization || submitting}
                  >
                    <option value="">בחר התמחות משנית</option>
                    {getSubSpecialtiesForMain(formData.majorSpecialization).map(secondSpecialization => (
                      <option key={secondSpecialization} value={secondSpecialization}>{secondSpecialization}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? 'עדכן מטפל' : 'הוסף מטפל')}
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
              <h2 className="table-title">רשימת מטפלים ({filteredTherapists.length} מתוך {therapists.length})</h2>
              
              {/* סרגל חיפוש וסינון */}
              <div className="table-filters">
                <div className="filter-group">
                  <input
                    type="text"
                    placeholder="חיפוש לפי קוד או תיאור..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-input form-input--small"
                  />
                </div>
                
                <div className="filter-group">
                  <select
                    value={filterSpecialty}
                    onChange={(e) => setFilterSpecialty(e.target.value)}
                    className="form-select form-select--small"
                  >
                    <option value="">כל התמחויות</option>
                    {Object.values(THERAPIST_SPECIALTIES).map(specialty => (
                      <option key={specialty} value={specialty}>{specialty}</option>
                    ))}
                  </select>
                </div>
                
                <div className="filter-group">
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="form-select form-select--small"
                  >
                    <option value={5}>5 בעמוד</option>
                    <option value={10}>10 בעמוד</option>
                    <option value={20}>20 בעמוד</option>
                    <option value={50}>50 בעמוד</option>
                  </select>
                </div>
              </div>
            </header>
            
            {filteredTherapists.length === 0 ? (
              searchTerm || filterSpecialty ? (
                <EmptyState 
                  icon="🔍"
                  title="לא נמצאו תוצאות"
                  description={`לא נמצאו מטפלים ${searchTerm ? `המכילים "${searchTerm}"` : ''} ${filterSpecialty ? `בהתמחות "${filterSpecialty}"` : ''}`}
                  action={
                    <button 
                      className="btn btn--secondary" 
                      onClick={() => {
                        setSearchTerm('');
                        setFilterSpecialty('');
                      }}
                    >
                      נקה סינונים
                    </button>
                  }
                />
              ) : (
                <EmptyState 
                  icon="👨‍⚕️"
                  title="אין מטפלים במערכת"
                  description="הוסף מטפל ראשון באמצעות הטופס למעלה"
                  action={
                    <button 
                      className="btn btn--primary" 
                      onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                    >
                      הוסף מטפל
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
                        <th className="table-cell table-cell--head">כתובת מייל</th>
                        <th className="table-cell table-cell--head">מספר טלפון</th>
                        <th className="table-cell table-cell--head">שפות</th>
                        <th className="table-cell table-cell--head">השכלה</th>
                        <th className="table-cell table-cell--head">שנות ניסיון</th>
                        <th className="table-cell table-cell--head">התמחות ראשית</th>
                        <th className="table-cell table-cell--head">התמחות משנית</th>
                        <th className="table-cell table-cell--head">השתיכות לארגון</th>
                        <th className="table-cell table-cell--head">שיטת יעוץ</th>
                        <th className="table-cell table-cell--head">אישור לשיחת וידאו</th>
                        <th className="table-cell table-cell--head">מחיר שיחת וידאו מלאה</th>
                        <th className="table-cell table-cell--head">מחיר שיחת וידאו קצרה</th>
                        <th className="table-cell table-cell--head table-cell--center">פעולות</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((therapist) => (
                        <tr key={therapist._id} className="table-row">
                          <td className="table-cell table-cell--code">{therapist.licenseNumber}</td>
                          <td className="table-cell">{therapist.fullName}</td>
                          <td className="table-cell">{therapist.email || '-'}</td>
                          <td className="table-cell">{therapist.phone || '-'}</td>
                          <td className="table-cell">{therapist.languages.join(', ')|| '-'}</td>
                          <td className="table-cell">{therapist.education}</td>
                          <td className="table-cell">{therapist.yearsOfExperience}</td>
                          <td className="table-cell">{therapist.secondSpecialization || '-'}</td>
                          <td className="table-cell">{therapist.majorSpecialization}</td>
                          <td className="table-cell">{therapist.organisation || '-'}</td>
                          <td className="table-cell">{therapist.consultingMethod || '-'}</td>
                          <td className="table-cell">{therapist.videoConsulting || '-'}</td>
                          <td className="table-cell">{therapist.fullSessionPrice || '-'}</td>
                          <td className="table-cell">{therapist.shortSessionPrice || '-'}</td>
                          <td className="table-cell table-cell--center">
                            <div className="table-actions">
                              <button
                                onClick={() => handleEdit(therapist)}
                                className="btn btn--small btn--warning"
                                title="ערוך מטפל"
                              >
                                ערוך
                              </button>
                              <button
                                onClick={() => handleDelete(therapist._id)}
                                className="btn btn--small btn--danger"
                                title="מחק מטפל"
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
                    totalItems={filteredTherapists.length}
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

export default Therapists;