import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Ages = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.AGES}
      pageTitle="ניהול טווחי גילאים"
      entityName="טווח גילאים"
      entityNamePlural="טווחי גילאים"
      loadingMessage="טוען רשימת טווחי גילאים..."
      fields={[
        {
          name: 'range',
          label: 'טווח גילאים',
          placeholder: 'לדוגמה: 18-25, 26-35, 36-50, 51+',
          required: true
        }
      ]}
      tableColumns={[
        { key: '_id', label: 'קוד' },
        { key: 'range', label: 'טווח גילאים' }
      ]}
      enableEdit={true}
      enableDelete={true}
    />
  );
};

export default Ages;

