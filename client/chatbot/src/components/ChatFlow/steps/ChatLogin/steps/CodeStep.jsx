import React from 'react';
import OTPCodeInput from '../../../../../../../commonClient/components/OTPCodeInput';

const CodeStep = ({ 
  onCodeVerification, 
  email, 
  loading, 
  error 
}) => {
  // TODO: Add code expiration timer display
  // TODO: Handle auto-resend functionality
  // TODO: Add analytics tracking for code verification attempts
  
  return (
    <OTPCodeInput 
      onSubmit={onCodeVerification} 
      email={email} 
      isLoading={loading} 
      error={error}
    />
  );
};

export default CodeStep;