import React from 'react';
import ActionRenderer from '../../ActionRenderer/Index';

const ActionList = ({ actions }) => {
  return (
    <div style={{ marginTop: '20px' }}>
      {actions.map((action) => (
        <div key={action.id} style={{ marginBottom: '15px' }}>
          <ActionRenderer
            action={action.type}
            value={action.content} // Pass the saved content of the action
            isDisabled={true}     // Render it in read-only mode
          />
        </div>
      ))}
    </div>
  );
};

export default ActionList;