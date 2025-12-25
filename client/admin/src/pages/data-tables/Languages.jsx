import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Languages = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.LANGUAGES}
      pageTitle="ניהול שפות המערכת"
      entityName="שפה"
      entityNamePlural="שפות"
      loadingMessage="טוען רשימת שפות..."
      fields={[
        {
          name: 'nameHeb',
          label: 'שם בעברית',
          placeholder: 'עברית',
          required: true
        },
        {
          name: 'nameEng',
          label: 'שם באנגלית',
          placeholder: 'Hebrew',
          required: true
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

export default Languages;
