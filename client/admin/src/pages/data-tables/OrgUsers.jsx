import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { apiService } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { SUCCESS_MESSAGES, DEFAULT_GENDERS } from '../../utils/constants';

const OrgUsers = () => {
  const [orgUsers, setOrgUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [genders, setGenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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

  const resetForm = () => {
    setFormData({
      code: '', isOrgUser: false, orgCode: '', firstName: '', lastName: '',
      nickname: '', gender: '', birthYear: '', description: ''
    });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.code || !formData.firstName || !formData.lastName) {
      setError('יש למלא את השדות החובה');
      return;
    }

    try {
      const dataToSend = {
        ...formData,
        birthYear: formData.birthYear ? parseInt(formData.birthYear) : null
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
    setError('');
    setSuccessMessage('');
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
  };

  const getOrgName = (orgCode) => {
    const org = organizations.find(o => o.code === orgCode);
    return org ? org.nameHeb : orgCode;
  };

  const getGenderName = (genderCode) => {
    const gender = genders.find(g => g.code === genderCode);
    return gender ? gender.name : genderCode;
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <Layout><LoadingSpinner message="טוען נתוני משתמשים ארגוניים..." /></Layout>;
  }

  return (
    <Layout>
      <div>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#2c3e50' }}>
          ניהול משתמשים ארגוניים
        </h1>

        {error && <ErrorMessage message={error} onRetry={fetchData} />}
        {successMessage && (
          <div style={{
            backgroundColor: '#d4edda', color: '#155724', padding: '12px',
            borderRadius: '4px', border: '1px solid #c3e6cb', margin: '1rem 0', textAlign: 'center'
          }}>
            {successMessage}
          </div>
        )}

        {/* Form */}
        <div style={{
          backgroundColor: 'white', padding: '2rem', borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '2rem'
        }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>
            {editing ? 'עריכת משתמש ארגוני' : 'הוספת משתמש ארגוני חדש'}
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>קוד משתמש *</label>
                <input type="text" name="code" value={formData.code} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="קוד ייחודי למשתמש" required />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', paddingTop: '2rem' }}>
                <input type="checkbox" name="isOrgUser" checked={formData.isOrgUser} onChange={handleChange}
                  style={{ marginLeft: '0.5rem' }} />
                <label style={{ fontWeight: 'bold' }}>משתמש ארגוני</label>
              </div>

              {formData.isOrgUser && (
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>ארגון</label>
                  <select name="orgCode" value={formData.orgCode} onChange={handleChange}
                    style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}>
                    <option value="">בחר ארגון</option>
                    {organizations.map(org => (
                      <option key={org.code} value={org.code}>{org.nameHeb}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>שם פרטי *</label>
                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="שם פרטי" required />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>שם משפחה *</label>
                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="שם משפחה" required />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>כינוי</label>
                <input type="text" name="nickname" value={formData.nickname} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="כינוי" />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>מגדר</label>
                <select name="gender" value={formData.gender} onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}>
                  <option value="">בחר מגדר</option>
                  {genders.map(gender => (
                    <option key={gender.code} value={gender.code}>{gender.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>שנת לידה</label>
                <input type="number" name="birthYear" value={formData.birthYear} onChange={handleChange}
                  min="1900" max={new Date().getFullYear()}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="1990" />
              </div>

              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>תיאור</label>
                <textarea name="description" value={formData.description} onChange={handleChange}
                  rows="3" style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' }}
                  placeholder="תיאור נוסף על המשתמש" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" style={{
                padding: '0.75rem 1.5rem', backgroundColor: editing ? '#f39c12' : '#3498db', color: 'white',
                border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem'
              }}>
                {editing ? 'עדכן משתמש' : 'הוסף משתמש'}
              </button>
              
              {editing && (
                <button type="button" onClick={resetForm} style={{
                  padding: '0.75rem 1.5rem', backgroundColor: '#95a5a6', color: 'white',
                  border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem'
                }}>ביטול</button>
              )}
            </div>
          </form>
        </div>

        {/* Users List */}
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <h2 style={{ padding: '1rem 2rem', margin: 0, backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6', color: '#2c3e50' }}>
            רשימת משתמשים ארגוניים ({orgUsers.length})
          </h2>
          
          {orgUsers.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>לא נמצאו משתמשים ארגוניים במערכת</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>קוד</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>שם מלא</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>כינוי</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>ארגון</th>
                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>מגדר</th>
                    <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>שנת לידה</th>
                    <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>פעולות</th>
                  </tr>
                </thead>
                <tbody>
                  {orgUsers.map((user) => (
                    <tr key={user._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '1rem' }}>{user.code}</td>
                      <td style={{ padding: '1rem' }}>{`${user.firstName} ${user.lastName}`}</td>
                      <td style={{ padding: '1rem' }}>{user.nickname || '-'}</td>
                      <td style={{ padding: '1rem' }}>{user.isOrgUser ? getOrgName(user.orgCode) : 'לא ארגוני'}</td>
                      <td style={{ padding: '1rem' }}>{user.gender ? getGenderName(user.gender) : '-'}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{user.birthYear || '-'}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button onClick={() => handleEdit(user)} style={{
                          padding: '0.5rem 1rem', backgroundColor: '#f39c12', color: 'white',
                          border: 'none', borderRadius: '4px', cursor: 'pointer', marginLeft: '0.5rem', fontSize: '0.9rem'
                        }}>ערוך</button>
                        <button onClick={() => handleDelete(user._id)} style={{
                          padding: '0.5rem 1rem', backgroundColor: '#e74c3c', color: 'white',
                          border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem'
                        }}>מחק</button>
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

export default OrgUsers;