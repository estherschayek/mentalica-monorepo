const { jwt: { AccessToken } } = require('twilio');
const VideoGrant = AccessToken.VideoGrant;

// וולידציה של פרמטרים נכנסים
function validateRequest(queryParams) {
  const errors = [];
  
  const identity = (queryParams.identity || '').trim();
  const room = (queryParams.room || '').trim();
  
  if (!identity) {
    errors.push('Identity is required');
  } else if (identity.length < 2) {
    errors.push('Identity must be at least 2 characters');
  } else if (identity.length > 50) {
    errors.push('Identity cannot exceed 50 characters');
  }
  
  if (!room) {
    errors.push('Room name is required');
  } else if (room.length < 2) {
    errors.push('Room name must be at least 2 characters');
  } else if (room.length > 50) {
    errors.push('Room name cannot exceed 50 characters');
  }
  
  // בדיקת תווים מיוחדים
  const validPattern = /^[a-zA-Z0-9\u0590-\u05FF\s_-]+$/;
  if (identity && !validPattern.test(identity)) {
    errors.push('Identity contains invalid characters');
  }
  if (room && !validPattern.test(room)) {
    errors.push('Room name contains invalid characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    data: {
      identity: identity || `user_${Math.floor(Math.random() * 10000)}`,
      room: room || 'defaultRoom'
    }
  };
}

// יצירת טוקן Twilio
function generateToken(identity, roomName) {
  // בדיקת משתני סביבה נדרשים
  const requiredEnvVars = ['TWILIO_ACCOUNT_SID', 'TWILIO_API_KEY_SID', 'TWILIO_API_KEY_SECRET'];
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    throw new Error(`Missing environment variables: ${missingVars.join(', ')}`);
  }

  try {
    // יצירת טוקן עם הרשאות וידאו
    const token = new AccessToken(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_API_KEY_SID,
      process.env.TWILIO_API_KEY_SECRET,
      { 
        identity,
        ttl: 3600 // טוקן בתוקף לשעה
      }
    );

    // הוספת הרשאת וידאו לחדר הספציפי
    const grant = new VideoGrant({ 
      room: roomName,
      // אפשרויות נוספות לבקרה
      recordParticipantsOnConnect: false,
      maxParticipants: 50
    });
    
    token.addGrant(grant);
    
    const jwtToken = token.toJwt();
    const expires = new Date(Date.now() + 3600 * 1000); // שעה מהיום
    
    return {
      token: jwtToken,
      expires
    };
    
  } catch (e) {
    console.error('Error generating Twilio token:', e);
    throw new Error('Failed to create access token');
  }
}

// פונקציה לבדיקת תקינות הגדרות Twilio
function validateTwilioConfig() {
  const requiredVars = ['TWILIO_ACCOUNT_SID', 'TWILIO_API_KEY_SID', 'TWILIO_API_KEY_SECRET'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  return {
    isValid: missingVars.length === 0,
    missingVars
  };
}

module.exports = {
  validateRequest,
  generateToken,
  validateTwilioConfig
};