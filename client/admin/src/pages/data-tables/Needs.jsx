import React from 'react';
import GenericDataTable from '../../components/data-tables/GenericDataTable';
import { API_ENDPOINTS } from '../../utils/constants';

const Needs = () => {
  return (
    <GenericDataTable
      apiEndpoint={API_ENDPOINTS.NEEDS}
      pageTitle="ניהול צרכי המערכת"
      entityName="צורך"
      entityNamePlural="צרכים"
      loadingMessage="טוען רשימת צרכים ..."
      fields={[
   
        {
          name: 'nameHeb',
          label: 'שם בעברית',
          placeholder: 'צורך בעברית',
          required: true
        },
        {
          name: 'nameEng',
          label: 'שם באנגלית',
          placeholder: 'Need in English',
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
      customValidation={(formData, items, editing) => {
        const errors = {};
        // Check for duplicate code, but exclude the item being edited
        if (items.some(item => item.code === formData.code?.trim() && item._id !== editing?._id)) {
          errors.code = 'קוד זה כבר קיים במערכת';
        }
        return errors;
      }}
    />
  );
};

export default Needs;
