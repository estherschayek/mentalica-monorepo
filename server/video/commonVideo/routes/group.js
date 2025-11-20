const express = require('express');
const router = express.Router();
const twilio = require('twilio');

// יצירת Twilio client
const client = twilio(
  process.env.TWILIO_API_KEY_SID,
  process.env.TWILIO_API_KEY_SECRET,
  { accountSid: process.env.TWILIO_ACCOUNT_SID }
);

// רשימת מנחים מורשים (בפרודקשן - מ-DB)
const AUTHORIZED_MODERATORS = [
  'moderator@example.com',
  'admin@mentalica.com',
  // הוסיפי כאן מנחים מורשים או שלפי מ-DB
];

// בדיקה אם משתמש הוא מנחה מורשה
function isAuthorizedModerator(identity) {
  // בפרודקשן - בדוק ב-DB
  return AUTHORIZED_MODERATORS.includes(identity) || identity.toLowerCase().includes('moderator');
}

// יצירת חדר קבוצתי
router.post('/rooms/create', async (req, res) => {
  try {
    const { roomName, maxParticipants = 12, identity, role } = req.body;

    if (!roomName) {
      return res.status(400).json({ error: 'Room name is required' });
    }

    // אם המשתמש רוצה להיות מנחה - בדוק אם מורשה
    if (role === 'moderator' && !isAuthorizedModerator(identity)) {
      return res.status(403).json({ 
        error: 'Unauthorized moderator',
        message: 'אינך מורשה להיות מנחה'
      });
    }

    let room;
    let existed = false;

    try {
      // נסה למצוא חדר קיים
      room = await client.video.v1.rooms(roomName).fetch();
      existed = true;
      console.log('📌 חדר קיים:', room.uniqueName);
    } catch (error) {
      // אם החדר לא קיים - צור חדש
      if (error.code === 20404) {
        room = await client.video.v1.rooms.create({
          uniqueName: roomName,
          type: 'group',
          maxParticipants: maxParticipants,
          recordParticipantsOnConnect: false,
          statusCallback: process.env.TWILIO_STATUS_CALLBACK_URL
        });
        console.log('🆕 חדר חדש נוצר:', room.uniqueName);
      } else {
        throw error;
      }
    }

    res.json({
      success: true,
      room: {
        sid: room.sid,
        name: room.uniqueName,
        status: room.status,
        type: room.type,
        maxParticipants: room.maxParticipants,
        existed
      }
    });

  } catch (error) {
    console.error('❌ שגיאה ביצירת חדר:', error);
    res.status(500).json({ 
      error: 'Failed to create room',
      message: error.message
    });
  }
});

// קבלת מידע על חדר
router.get('/rooms/:roomName', async (req, res) => {
  try {
    const { roomName } = req.params;

    const room = await client.video.v1.rooms(roomName).fetch();

    res.json({
      success: true,
      room: {
        sid: room.sid,
        name: room.uniqueName,
        status: room.status,
        type: room.type,
        maxParticipants: room.maxParticipants,
        duration: room.duration,
        dateCreated: room.dateCreated
      }
    });

  } catch (error) {
    if (error.code === 20404) {
      return res.status(404).json({ error: 'Room not found' });
    }
    console.error('❌ שגיאה בשליפת חדר:', error);
    res.status(500).json({ error: 'Failed to fetch room' });
  }
});

// קבלת רשימת משתתפים בחדר
router.get('/rooms/:roomName/participants', async (req, res) => {
  try {
    const { roomName } = req.params;

    const participants = await client.video.v1
      .rooms(roomName)
      .participants
      .list();

    res.json({
      success: true,
      count: participants.length,
      participants: participants.map(p => ({
        sid: p.sid,
        identity: p.identity,
        status: p.status,
        duration: p.duration,
        dateCreated: p.dateCreated
      }))
    });

  } catch (error) {
    console.error('❌ שגיאה בשליפת משתתפים:', error);
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

// סגירת חדר
router.post('/rooms/:roomName/close', async (req, res) => {
  try {
    const { roomName } = req.params;

    const room = await client.video.v1
      .rooms(roomName)
      .update({ status: 'completed' });

    res.json({
      success: true,
      room: {
        sid: room.sid,
        name: room.uniqueName,
        status: room.status
      }
    });

  } catch (error) {
    console.error('❌ שגיאה בסגירת חדר:', error);
    res.status(500).json({ error: 'Failed to close room' });
  }
});

// בדיקת הרשאת מנחה
router.post('/check-moderator', async (req, res) => {
  try {
    const { identity } = req.body;

    if (!identity) {
      return res.status(400).json({ error: 'Identity is required' });
    }

    const isAuthorized = isAuthorizedModerator(identity);

    res.json({
      success: true,
      isAuthorized,
      identity
    });

  } catch (error) {
    console.error('❌ שגיאה בבדיקת מנחה:', error);
    res.status(500).json({ error: 'Failed to check moderator status' });
  }
});

module.exports = router;