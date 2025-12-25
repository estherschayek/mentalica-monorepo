// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import Layout from '../../components/layout/Layout';
// import LoadingSpinner from '../../components/common/LoadingSpinner';
// import ErrorMessage from '../../components/common/ErrorMessage';
// import SuccessMessage from '../../components/common/SuccessMessage';
// import EmptyState from '../../components/common/EmptyState';
// import { apiService } from '../../utils/api';
// import { API_ENDPOINTS } from '../../utils/constants';
// import { SUCCESS_MESSAGES } from '../../utils/constants';

// const Genders = () => {
//   const [genders, setGenders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const [validationErrors, setValidationErrors] = useState({});
//   const [formData, setFormData] = useState({ code: '', name: '' });
//   const [successMessage, setSuccessMessage] = useState('');
//   const navigate = useNavigate();

//   const fetchGenders = async () => {
//     setLoading(true);
//     setError('');
    
//     try {
//       const data = await apiService.getAll(API_ENDPOINTS.GENDERS, navigate);
//       setGenders(data);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const validateForm = () => {
//     const errors = {};
    
//     if (!formData.code.trim()) {
//       errors.code = 'קוד מגדר נדרש';
//     } else if (formData.code.length < 1) {
//       errors.code = 'קוד חייב להכיל לפחות תו אחד';
//     }
    
//     if (!formData.name.trim()) {
//       errors.name = 'שם המגדר נדרש';
//     } else if (formData.name.length < 2) {
//       errors.name = 'שם חייב להכיל לפחות 2 תווים';
//     }

//     if (genders.some(item => item.code === formData.code.trim())) {
//       errors.code = 'קוד זה כבר קיים במערכת';
//     }

//     setValidationErrors(errors);
//     return Object.keys(errors).length === 0;
//   };

//   const resetForm = () => {
//     setFormData({ code: '', name: '' });
//     setValidationErrors({});
//     setError('');
//     setSuccessMessage('');
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (!validateForm()) {
//       setError('יש לתקן את השגיאות בטופס');
//       return;
//     }

//     setSubmitting(true);
//     setError('');
//     setSuccessMessage('');

//     try {
//       const trimmedData = {
//         code: formData.code.trim(),
//         name: formData.name.trim()
//       };

//       await apiService.create(API_ENDPOINTS.GENDERS, trimmedData, navigate);
//       setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - מגדר`);
//       resetForm();
//       fetchGenders();
//       setTimeout(() => setSuccessMessage(''), 3000);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
    
//     if (validationErrors[name]) {
//       setValidationErrors(prev => ({
//         ...prev,
//         [name]: ''
//       }));
//     }
//   };

//   useEffect(() => {
//     fetchGenders();
//   }, []);

//   if (loading) return (
//     <Layout>
//       <LoadingSpinner message="טוען רשימת מגדרים..." />
//     </Layout>
//   );

//   return (
//     <Layout>
//       <div className="admin-page">
//         <header className="page-header">
//           <h1 className="page-title">ניהול מגדרים</h1>
//         </header>

//         {error && <ErrorMessage message={error} onRetry={fetchGenders} />}
        
//         {successMessage && (
//           <SuccessMessage 
//             message={successMessage} 
//             onClose={() => setSuccessMessage('')}
//           />
//         )}

//         <section className="form-section">
//           <div className="form-container">
//             <h2 className="form-title">הוספת מגדר חדש</h2>
            
//             <form onSubmit={handleSubmit}>
//               <div className="form-grid form-grid--simple">
//                 <div className="form-group">
//                   <label className="form-label">קוד מגדר *</label>
//                   <input 
//                     type="text" 
//                     name="code" 
//                     value={formData.code} 
//                     onChange={handleChange}
//                     className={`form-input ${validationErrors.code ? 'form-input--error' : ''}`}
//                     placeholder="M, F, O..." 
//                     disabled={submitting}
//                     required 
//                   />
//                   {validationErrors.code && (
//                     <span className="form-error">{validationErrors.code}</span>
//                   )}
//                 </div>
                
//                 <div className="form-group">
//                   <label className="form-label">שם המגדר *</label>
//                   <input 
//                     type="text" 
//                     name="name" 
//                     value={formData.name} 
//                     onChange={handleChange}
//                     className={`form-input ${validationErrors.name ? 'form-input--error' : ''}`}
//                     placeholder="זכר, נקבה, אחר..." 
//                     disabled={submitting}
//                     required 
//                   />
//                   {validationErrors.name && (
//                     <span className="form-error">{validationErrors.name}</span>
//                   )}
//                 </div>
//               </div>
              
//               <div className="form-actions">
//                 <button 
//                   type="submit" 
//                   className="btn btn--primary"
//                   disabled={submitting}
//                 >
//                   {submitting ? 'שומר...' : 'הוסף מגדר'}
//                 </button>
                
//                 <button
//                   type="button"
//                   onClick={resetForm}
//                   className="btn btn--secondary"
//                   disabled={submitting}
//                 >
//                   נקה טופס
//                 </button>
//               </div>
//             </form>
//           </div>
//         </section>

//         <section className="table-section">
//           <div className="table-container">
//             <header className="table-header">
//               <h2 className="table-title">רשימת מגדרים ({genders.length})</h2>
//             </header>
            
//             {genders.length === 0 ? (
//               <EmptyState 
//                 icon="👥"
//                 title="לא נמצאו מגדרים במערכת"
//                 description="הוסף מגדר ראשון באמצעות הטופס למעלה"
//                 action={
//                   <button 
//                     className="btn btn--primary" 
//                     onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
//                   >
//                     הוסף מגדר
//                   </button>
//                 }
//               />
//             ) : (
//               <div className="table-responsive">
//                 <table className="data-table">
//                   <thead className="table-head">
//                     <tr>
//                       <th className="table-cell table-cell--head">קוד</th>
//                       <th className="table-cell table-cell--head">שם המגדר</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {genders.map((gender) => (
//                       <tr key={gender._id} className="table-row">
//                         <td className="table-cell table-cell--code">{gender.code}</td>
//                         <td className="table-cell">{gender.name}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </section>
//       </div>
//     </Layout>
//   );
// };

// export default Genders;

import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Genders = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.GENDERS}
      pageTitle="ניהול מגדר המערכת"
      entityName="מגדר"
      entityNamePlural="מגדרים"
      loadingMessage="טוען רשימת מגדרים ..."
      fields={[
        {
          name: 'nameHeb',
          label: 'שם בעברית',
          placeholder: 'מגדר בעברית',
          required: true
        },
        {
          name: 'nameEng',
          label: 'שם באנגלית',
          placeholder: 'Gender in English',
          required: false
        }
      ]}
      tableColumns={[
        { key: '_id', label: 'קוד' },
        { key: 'nameHeb', label: 'שם בעברית' },
        { key: 'nameEng', label: 'שם באנגלית' }
      ]}
      enableEdit={true}
      enableDelete={true}
    />
  );
};

export default Genders;