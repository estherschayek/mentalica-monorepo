const express = require('express');
const router = express.Router();
const twilio = require('twilio');

// אתחול Twilio Client
const client = twilio(
  process.env.TWILIO_API_KEY_SID,
  process.env.TWILIO_API_KEY_SECRET,
  { accountSid: process.env.TWILIO_ACCOUNT_SID }
);

// יצירת חדר קבוצתי חדש
router.post('/create', async (req, res) => {
  try {
    const { roomName, maxParticipants = 12 } = req.body;

    if (!roomName) {
      return res.status(400).json({ 
        error: 'Room name is required' 
      });
    }

    // בדוק אם החדר כבר קיים
    let room;
    try {
      room = await client.video.v1.rooms(roomName).fetch();
      console.log('📌 חדר קיים:', room.uniqueName);
      
      return res.json({
        success: true,
        room: {
          sid: room.sid,
          uniqueName: room.uniqueName,
          status: room.status,
          type: room.type,
          maxParticipants: room.maxParticipants,
          existed: true
        }
      });
    } catch (e) {
      // חדר לא קיים - ניצור חדש
      if (e.code === 20404) {
        console.log('🆕 יוצר חדר חדש:', roomName);
        
        room = await client.video.v1.rooms.create({
          uniqueName: roomName,
          type: 'group', // 🎯 חדר קבוצתי!
          maxParticipants: maxParticipants,
          recordParticipantsOnConnect: false,
          statusCallback: process.env.TWILIO_STATUS_CALLBACK_URL || undefined
        });

        console.log('✅ חדר נוצר:', room.sid);

        return res.json({
          success: true,
          room: {
            sid: room.sid,
            uniqueName: room.uniqueName,
            status: room.status,
            type: room.type,
            maxParticipants: room.maxParticipants,
            existed: false
          }
        });
      }
      
      throw e;
    }

  } catch (error) {
    console.error('❌ שגיאה ביצירת חדר:', error);
    res.status(500).json({ 
      error: 'Failed to create room',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// קבלת מידע על חדר
router.get('/:roomName', async (req, res) => {
  try {
    const { roomName } = req.params;

    const room = await client.video.v1.rooms(roomName).fetch();

    res.json({
      success: true,
      room: {
        sid: room.sid,
        uniqueName: room.uniqueName,
        status: room.status,
        type: room.type,
        maxParticipants: room.maxParticipants,
        duration: room.duration
      }
    });

  } catch (error) {
    if (error.code === 20404) {
      return res.status(404).json({ 
        error: 'Room not found' 
      });
    }

    console.error('❌ שגיאה בשליפת חדר:', error);
    res.status(500).json({ 
      error: 'Failed to fetch room',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// קבלת רשימת משתתפים בחדר
router.get('/:roomName/participants', async (req, res) => {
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
        startTime: p.startTime
      }))
    });

  } catch (error) {
    if (error.code === 20404) {
      return res.status(404).json({ 
        error: 'Room not found' 
      });
    }

    console.error('❌ שגיאה בשליפת משתתפים:', error);
    res.status(500).json({ 
      error: 'Failed to fetch participants',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// סגירת חדר
router.post('/:roomName/close', async (req, res) => {
  try {
    const { roomName } = req.params;

    const room = await client.video.v1
      .rooms(roomName)
      .update({ status: 'completed' });

    res.json({
      success: true,
      message: 'Room closed',
      room: {
        sid: room.sid,
        uniqueName: room.uniqueName,
        status: room.status
      }
    });

  } catch (error) {
    if (error.code === 20404) {
      return res.status(404).json({ 
        error: 'Room not found' 
      });
    }

    console.error('❌ שגיאה בסגירת חדר:', error);
    res.status(500).json({ 
      error: 'Failed to close room',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;