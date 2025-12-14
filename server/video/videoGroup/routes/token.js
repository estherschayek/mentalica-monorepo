const express = require('express');
const router = express.Router();
const { jwt: { AccessToken } } = require('twilio');
const VideoGrant = AccessToken.VideoGrant;

router.get('/', async (req, res) => {
  try {
    const { identity, room, role = 'participant' } = req.query;
    
    if (!identity || !room) {
      return res.status(400).json({ error: 'Missing identity or room' });
    }

    const token = new AccessToken(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_API_KEY_SID,
      process.env.TWILIO_API_KEY_SECRET,
      { identity, ttl: 3600 }
    );

    const grant = new VideoGrant({ 
      room: room
    });
    
    token.addGrant(grant);

    res.json({
      success: true,
      identity,
      role,
      token: token.toJwt()
    });
    console.log(`✅ Token generated for identity: ${identity}, room: ${room}, role: ${role}`);
    
  } catch (error) {
    console.error('❌Error:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

module.exports = router;
