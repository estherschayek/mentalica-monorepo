import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Emotions = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.EMOTIONS}
      pageTitle="ניהול רגשות המערכת"
      entityName="רגש"
      entityNamePlural="רגשות"
      loadingMessage="טוען רשימת רגשות ..."
      fields={[
        {
          name: 'nameHeb',
          label: 'שם בעברית',
          placeholder: 'רגש בעברית',
          required: true
        },
        {
          name: 'nameEng',
          label: 'שם באנגלית',
          placeholder: 'Emotion in English',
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

export default Emotions;
