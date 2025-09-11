import React from 'react';

const EmptyState = ({ 
  icon, 
  title, 
  description, 
  action, 
  type = 'default' 
}) => {
  const defaultIcons = {
    default: '📄',
    therapists: '👨‍⚕️',
    organizations: '🏢',
    texts: '📝',
    users: '👥'
  };

  const displayIcon = icon || defaultIcons[type] || defaultIcons.default;

  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        {displayIcon}
      </div>
      
      <h3 className="empty-state__title">
        {title}
      </h3>
      
      {description && (
        <p className="empty-state__description">
          {description}
        </p>
      )}
      
      {action && (
        <div className="empty-state__action">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;