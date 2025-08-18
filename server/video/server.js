require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { jwt: { AccessToken } } = require('twilio');
const VideoGrant = AccessToken.VideoGrant;

const app = express();

// מאפשר גישה מכל מקור
app.use(cors());

// נתיב ליצירת טוקן גישה ל־Twilio Video
app.get('/token', (req, res) => {
  try {
    const identity = (req.query.identity || '').trim() || `user_${Math.floor(Math.random() * 10000)}`;
    const roomName = (req.query.room || 'defaultRoom').trim();

    // יצירת טוקן עם הרשאה להצטרפות לחדר
    const token = new AccessToken(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_API_KEY_SID,
      process.env.TWILIO_API_KEY_SECRET,
      { identity }
    );

    token.addGrant(new VideoGrant({ room: roomName }));
    res.send({ identity, token: token.toJwt() });
  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).send({ error: 'Failed to generate token' });
  }
});

// הפעלת שרת על פורט מוגדר
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Token server running on ${PORT}`);
});
