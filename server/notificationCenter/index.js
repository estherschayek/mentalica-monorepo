const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');


require('../commonServer/db')
const { createGateway } = require('./gateway');

// הגדרות
const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// בריאות
app.get('/health', (req, res) => {
    res.json({ ok: true, service: 'notification-center', time: new Date().toISOString() });
});

// שרת HTTP + Gateway
const server = http.createServer(app);
const gateway = createGateway(server); // Socket.IO gateway

// דוגמת טריגר (זמני) — להדגים אירוע סטטוס לנבדק
app.post('/_demo/status', (req, res) => {
    const { messageId, status } = req.body || {};
    gateway.notifyStatus(messageId || 'demo-id', status || 'queued');
    res.json({ ok: true });
});


/*connecting routes of api */
const notificationsRoutes = require('./routes/routes')
app.use('/api', notificationsRoutes);



///בדיקה שאכן החיבור למסד נתונים עובד
const { Message } = require('./src/models/message');

app.post('/api/dev/create-message', async (req, res) => {
    try {
        const doc = await Message.create({
            direction: 'outgoing',
            channel: 'email',
            module: 'users',
            type: 'reminder_user_session',
            userCode: 'user_42',
            toEmails: ['test@example.com'],
            title: 'תזכורת',
            content: 'פגישה מחר ב-10:00'
        });
        res.json({ id: doc._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});


server.listen(PORT, () => console.log(`Notification Center listening on http://localhost:${PORT}`));
