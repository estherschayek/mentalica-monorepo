import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const ConsultingMethods = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.CONSULTING_METHOD}
      pageTitle="ניהול שיטות יעוץ המערכת"
      entityName="שיטת יעוץ"
      entityNamePlural="שיטות יעוץ"
      loadingMessage="טוען רשימת שיטות יעוץ ..."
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

export default ConsultingMethods;
