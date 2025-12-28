import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Specializations = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.SPECIALIZATIONS}
      pageTitle="ניהול התמחויות ראשיות ותתיות"
      entityName="התמחות ראשית ותתית"
      entityNamePlural="התמחויות ראשיות ותתיות"
      loadingMessage="טוען רשימת התמחויות ראשיות ותתיות..."
      fields={[
        {
          name: 'majorSpecialization',
          label: 'שם התמחות ראשית',
          placeholder: 'לדוגמה: פסיכולוגיה, תזונה, כושר גופני',
          required: true
        },
        {
          name: 'subSpecializations',
          label: 'תתי התמחויות',
          placeholder: 'הזן תת-התמחות ולחץ Enter או לחץ על הוסף',
          type: 'array',
          required: false
        }
      ]}
      tableColumns={[
        { key: '_id', label: 'קוד' },
        { key: 'majorSpecialization', label: 'התמחות ראשית' },
        { 
          key: 'subSpecializations', 
          label: 'תתי התמחויות',
          render: (subSpecializations) => {
            if (!Array.isArray(subSpecializations) || subSpecializations.length === 0) {
              return <span style={{ color: '#999', fontStyle: 'italic' }}>אין תתי התמחויות</span>;
            }
            return (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {subSpecializations.map((st, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      backgroundColor: '#e3f2fd',
                      borderRadius: '12px',
                      fontSize: '12px'
                    }}
                  >
                    {st}
                  </span>
                ))}
              </div>
            );
          }
        }
      ]}
      enableEdit={true}
      enableDelete={true}
    />
  );
};

export default Specializations;
