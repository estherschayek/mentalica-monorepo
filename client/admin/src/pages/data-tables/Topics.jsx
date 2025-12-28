import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Topics = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.TOPICS}
      pageTitle="ניהול נושאים ותת-נושאים"
      entityName="נושא"
      entityNamePlural="נושאים"
      loadingMessage="טוען רשימת נושאים..."
      fields={[
        {
          name: 'topic',
          label: 'שם נושא',
          placeholder: 'לדוגמה: פסיכולוגיה, תזונה, כושר גופני',
          required: true
        },
        {
          name: 'subTopics',
          label: 'תת-נושאים',
          placeholder: 'הזן תת-נושא ולחץ Enter או לחץ על הוסף',
          type: 'array',
          required: false
        }
      ]}
      tableColumns={[
        { key: '_id', label: 'קוד' },
        { key: 'topic', label: 'נושא' },
        { 
          key: 'subTopics', 
          label: 'תת-נושאים',
          render: (subTopics) => {
            if (!Array.isArray(subTopics) || subTopics.length === 0) {
              return <span style={{ color: '#999', fontStyle: 'italic' }}>אין תת-נושאים</span>;
            }
            return (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {subTopics.map((st, idx) => (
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

export default Topics;
