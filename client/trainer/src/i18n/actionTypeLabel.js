// Centralized helper to resolve action type labels via i18n
// Usage: getActionTypeLabel(t, 'uploadImage')
export const getActionTypeLabel = (t, actionType) => {
  // Single source of truth: flowBuilder actionTypes
  // No fallbacks; translations must exist
  return t(`actionTypes.${actionType}`);
};






