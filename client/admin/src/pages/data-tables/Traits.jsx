import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Traits = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.TRAITS}
      pageTitle="ניהול תכונות המערכת"
      entityName="תכונה"
      entityNamePlural="תכונות"
      loadingMessage="טוען רשימת תכונות ..."
      fields={[
        {
          name: 'nameHeb',
          label: 'שם בעברית',
          placeholder: 'תכונה בעברית',
          required: true
        },
        {
          name: 'nameEng',
          label: 'שם באנגלית',
          placeholder: 'Trait in English',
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

export default Traits;
