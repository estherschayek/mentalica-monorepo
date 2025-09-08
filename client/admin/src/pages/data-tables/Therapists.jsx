import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { THERAPIST_SPECIALTIES, THERAPIST_SUB_SPECIALTIES, SUCCESS_MESSAGES } from '../../utils/constants';

const Therapists = () => {
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    mainSpecialty: '',
    subSpecialty: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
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

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      mainSpecialty: '',
      subSpecialty: ''
    });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.code || !formData.description || !formData.mainSpecialty) {
      setError('יש למלא את כל השדות החובה');
      return;
    }

    try {
      if (editing) {
        await apiService.update(API_ENDPOINTS.THERAPISTS, editing._id, formData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - מטפל`);
      } else {
        await apiService.create(API_ENDPOINTS.THERAPISTS, formData, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - מטפל`);
      }
      
      resetForm();
      fetchTherapists();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (therapist) => {
    setFormData({
      code: therapist.code,
      description: therapist.description,
      mainSpecialty: therapist.mainSpecialty,
      subSpecialty: therapist.subSpecialty || ''
    });
    setEditing(therapist);
    setError('');
    setSuccessMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק מטפל זה?')) {
      return;
    }

    try {
      await apiService.delete(API_ENDPOINTS.THERAPISTS, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} - מטפל`);
      fetchTherapists();
      
      // Clear success message after 3 seconds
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
    
    // If main specialty changes, clear sub specialty
    if (name === 'mainSpecialty') {
      setFormData(prev => ({
        ...prev,
        subSpecialty: ''
      }));
    }
  };

  const getSubSpecialtiesForMain = (mainSpecialty) => {
    const subSpecialties = [];
    
    switch (mainSpecialty) {
      case THERAPIST_SPECIALTIES.PSYCHOLOGY:
        subSpecialties.push(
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
        subSpecialties.push(
          THERAPIST_SUB_SPECIALTIES.MINDFULNESS,
          THERAPIST_SUB_SPECIALTIES.NLP,
          THERAPIST_SUB_SPECIALTIES.LISTENING_SUPPORT
        );
        break;
      case THERAPIST_SPECIALTIES.NUTRITION_COUNSELING:
        subSpecialties.push(
          THERAPIST_SUB_SPECIALTIES.RAMBAM_THEORY,
          THERAPIST_SUB_SPECIALTIES.VEGETARIANISM
        );
        break;
      case THERAPIST_SPECIALTIES.ORGANIZATIONAL_COUNSELING:
        subSpecialties.push(
          THERAPIST_SUB_SPECIALTIES.GROUP_FACILITATION,
          THERAPIST_SUB_SPECIALTIES.ORG_COMMUNITY_COUNSELING,
          THERAPIST_SUB_SPECIALTIES.GROUP_RESILIENCE
        );
        break;
    }
    
    return subSpecialties;
  };

  useEffect(() => {
    fetchTherapists();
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
      <div>
        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: '2rem',
          color: '#2c3e50'
        }}>
          ניהול מטפלים והתמחויות
        </h1>

        {error && <ErrorMessage message={error} onRetry={fetchTherapists} />}
        
        {successMessage && (
          <div style={{
            backgroundColor: '#d4edda',
            color: '#155724',
            padding: '12px',
            borderRadius: '4px',
            border: '1px solid #c3e6cb',
            margin: '1rem 0',
            textAlign: 'center'
          }}>
            {successMessage}
          </div>
        )}

        {/* Form for Add/Edit */}
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>
            {editing ? 'עריכת מטפל' : 'הוספת מטפל חדש'}
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '1rem',
              marginBottom: '1.5rem' 
            }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  קוד מטפל *
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="הכנס קוד מטפל"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  תיאור *
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="תיאור המטפל"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  התמחות ראשית *
                </label>
                <select
                  name="mainSpecialty"
                  value={formData.mainSpecialty}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  required
                >
                  <option value="">בחר התמחות ראשית</option>
                  {Object.values(THERAPIST_SPECIALTIES).map(specialty => (
                    <option key={specialty} value={specialty}>{specialty}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  התמחות משנית
                </label>
                <select
                  name="subSpecialty"
                  value={formData.subSpecialty}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  disabled={!formData.mainSpecialty}
                >
                  <option value="">בחר התמחות משנית</option>
                  {getSubSpecialtiesForMain(formData.mainSpecialty).map(subSpecialty => (
                    <option key={subSpecialty} value={subSpecialty}>{subSpecialty}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="submit"
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: editing ? '#f39c12' : '#3498db',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                {editing ? 'עדכן מטפל' : 'הוסף מטפל'}
              </button>
              
              {editing && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#95a5a6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                >
                  ביטול
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Therapists List */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <h2 style={{ 
            padding: '1rem 2rem', 
            margin: 0, 
            backgroundColor: '#f8f9fa',
            borderBottom: '1px solid #dee2e6',
            color: '#2c3e50'
          }}>
            רשימת מטפלים ({therapists.length})
          </h2>
          
          {therapists.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
              לא נמצאו מטפלים במערכת
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>קוד</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>תיאור</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>התמחות ראשית</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>התמחות משנית</th>
                    <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>פעולות</th>
                  </tr>
                </thead>
                <tbody>
                  {therapists.map((therapist) => (
                    <tr key={therapist._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '1rem' }}>{therapist.code}</td>
                      <td style={{ padding: '1rem' }}>{therapist.description}</td>
                      <td style={{ padding: '1rem' }}>{therapist.mainSpecialty}</td>
                      <td style={{ padding: '1rem' }}>{therapist.subSpecialty || '-'}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button
                          onClick={() => handleEdit(therapist)}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#f39c12',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            marginLeft: '0.5rem',
                            fontSize: '0.9rem'
                          }}
                        >
                          ערוך
                        </button>
                        <button
                          onClick={() => handleDelete(therapist._id)}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#e74c3c',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                          }}
                        >
                          מחק
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Therapists;