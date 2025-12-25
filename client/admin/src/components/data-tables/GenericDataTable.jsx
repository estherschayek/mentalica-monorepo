import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../layout/Layout';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import SuccessMessage from '../common/SuccessMessage';
import EmptyState from '../common/EmptyState';
import { apiService } from '../../utils/api';
import { SUCCESS_MESSAGES } from '../../utils/constants';

/**
 * Generic Data Table Component for CRUD operations
 * 
 * @param {Object} props
 * @param {string} props.apiEndpoint - API endpoint from API_ENDPOINTS
 * @param {string} props.pageTitle - Page title (e.g., "ניהול תכונות המערכת")
 * @param {string} props.entityName - Entity name in Hebrew (e.g., "תכונה", "רגש", "צורך")
 * @param {string} props.entityNamePlural - Entity name plural in Hebrew (e.g., "תכונות", "רגשות")
 * @param {Array} props.fields - Array of field configurations
 * @param {Object} props.fields[].name - Field name (e.g., "code", "nameHeb", "nameEng")
 * @param {string} props.fields[].label - Field label in Hebrew
 * @param {string} props.fields[].placeholder - Field placeholder
 * @param {boolean} props.fields[].required - Whether field is required
 * @param {boolean} props.fields[].disabledOnEdit - Whether field should be disabled when editing
 * @param {Function} props.fields[].validate - Optional custom validation function
 * @param {Array} props.tableColumns - Array of table column configurations
 * @param {string} props.tableColumns[].key - Data key to display
 * @param {string} props.tableColumns[].label - Column header label
 * @param {Function} props.tableColumns[].render - Optional custom render function
 * @param {boolean} props.enableEdit - Enable edit functionality (default: true)
 * @param {boolean} props.enableDelete - Enable delete functionality (default: true)
 * @param {Function} props.customValidation - Optional custom validation function
 * @param {Function} props.transformData - Optional function to transform data before sending to API
 */
const GenericDataTable = ({
  apiEndpoint,
  pageTitle,
  entityName,
  entityNamePlural,
  fields = [],
  tableColumns = [],
  enableEdit = true,
  enableDelete = true,
  customValidation,
  transformData,
  loadingMessage
}) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState(() => {
    const initial = {};
    fields.forEach(field => {
      initial[field.name] = '';
    });
    return initial;
  });
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const fetchItems = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await apiService.getAll(apiEndpoint, navigate);
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    fields.forEach(field => {
      const value = formData[field.name];
      
      if (field.required && !value?.trim()) {
        errors[field.name] = `${field.label} נדרש`;
      } else if (value?.trim() && value.trim().length < 2) {
        errors[field.name] = `${field.label} חייב להכיל לפחות 2 תווים`;
      }
      
      // Custom validation if provided
      if (field.validate && value?.trim()) {
        const customError = field.validate(value.trim(), formData);
        if (customError) {
          errors[field.name] = customError;
        }
      }
    });

    // Additional custom validation if provided
    if (customValidation) {
      const customErrors = customValidation(formData, items, editing);
      Object.assign(errors, customErrors);
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    const initial = {};
    fields.forEach(field => {
      initial[field.name] = '';
    });
    setFormData(initial);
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
      let dataToSend = {};
      fields.forEach(field => {
        const value = formData[field.name];
        dataToSend[field.name] = value?.trim() || '';
      });

      // Transform data if custom function provided
      if (transformData) {
        dataToSend = transformData(dataToSend);
      }

      if (editing) {
        await apiService.update(apiEndpoint, editing._id, dataToSend, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.UPDATED} - ${entityName}`);
      } else {
        await apiService.create(apiEndpoint, dataToSend, navigate);
        setSuccessMessage(`${SUCCESS_MESSAGES.CREATED} - ${entityName}`);
      }
      
      resetForm();
      fetchItems();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    const editData = {};
    fields.forEach(field => {
      editData[field.name] = item[field.name] || '';
    });
    setFormData(editData);
    setEditing(item);
    setValidationErrors({});
    setError('');
    setSuccessMessage('');
    
    document.querySelector('.form-container')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`האם אתה בטוח שברצונך למחוק ${entityName} זה?`)) {
      return;
    }

    try {
      await apiService.delete(apiEndpoint, id, navigate);
      setSuccessMessage(`${SUCCESS_MESSAGES.DELETED} - ${entityName}`);
      fetchItems();
      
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
    fetchItems();
  }, []);

  if (loading) return (
    <Layout>
      <LoadingSpinner message={loadingMessage || `טוען רשימת ${entityNamePlural}...`} />
    </Layout>
  );

  // Default table columns if not provided
  const defaultTableColumns = tableColumns.length > 0 ? tableColumns : [
    { key: '_id', label: 'קוד' },
    ...fields.map(field => ({ key: field.name, label: field.label }))
  ];

  return (
    <Layout>
      <div className="admin-page">
        <header className="page-header">
          <h1 className="page-title">{pageTitle}</h1>
        </header>

        {error && <ErrorMessage message={error} onRetry={fetchItems} />}
        
        {successMessage && (
          <SuccessMessage 
            message={successMessage} 
            onClose={() => setSuccessMessage('')}
          />
        )}

        <section className="form-section">
          <div className="form-container">
            <h2 className="form-title">
              {editing ? `עריכת ${entityName}` : `הוספת ${entityName} חדש`}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                {fields.map((field) => (
                  <div key={field.name} className="form-group">
                    <label className="form-label">
                      {field.label} {field.required && '*'}
                    </label>
                    <input 
                      type={field.type || 'text'}
                      name={field.name}
                      value={formData[field.name] || ''}
                      onChange={handleChange}
                      className={`form-input ${validationErrors[field.name] ? 'form-input--error' : ''}`}
                      placeholder={field.placeholder || ''}
                      disabled={submitting || (field.disabledOnEdit && editing)}
                      required={field.required}
                    />
                    {validationErrors[field.name] && (
                      <span className="form-error">{validationErrors[field.name]}</span>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className={`btn ${editing ? 'btn--warning' : 'btn--primary'}`}
                  disabled={submitting}
                >
                  {submitting ? 'שומר...' : (editing ? `עדכן ${entityName}` : `הוסף ${entityName} חדש`)}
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
              <h2 className="table-title">רשימת {entityNamePlural} ({items.length})</h2>
            </header>
            
            {items.length === 0 ? (
              <EmptyState 
                icon="🌐"
                title={`לא נמצאו ${entityNamePlural} במערכת`}
                description={`הוסף ${entityName} ראשוני באמצעות הטופס למעלה`}
                action={
                  <button 
                    className="btn btn--primary" 
                    onClick={() => document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' })}
                  >
                    הוסף {entityName}
                  </button>
                }
              />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead className="table-head">
                    <tr>
                      {defaultTableColumns.map((col, idx) => (
                        <th 
                          key={idx} 
                          className={`table-cell table-cell--head ${col.center ? 'table-cell--center' : ''}`}
                        >
                          {col.label}
                        </th>
                      ))}
                      {(enableEdit || enableDelete) && (
                        <th className="table-cell table-cell--head table-cell--center">פעולות</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item._id} className="table-row">
                        {defaultTableColumns.map((col, idx) => (
                          <td 
                            key={idx}
                            className={`table-cell ${col.key === '_id' ? 'table-cell--code' : ''} ${col.center ? 'table-cell--center' : ''}`}
                          >
                            {col.render 
                              ? col.render(item[col.key], item)
                              : (item[col.key] || '-')
                            }
                          </td>
                        ))}
                        {(enableEdit || enableDelete) && (
                          <td className="table-cell table-cell--center">
                            <div className="table-actions">
                              {enableEdit && (
                                <button
                                  onClick={() => handleEdit(item)}
                                  className="btn btn--small btn--warning"
                                  title={`ערוך ${entityName}`}
                                >
                                  ערוך
                                </button>
                              )}
                              {enableDelete && (
                                <button
                                  onClick={() => handleDelete(item._id)}
                                  className="btn btn--small btn--danger"
                                  title={`מחק ${entityName}`}
                                >
                                  מחק
                                </button>
                              )}
                            </div>
                          </td>
                        )}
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

export default GenericDataTable;

