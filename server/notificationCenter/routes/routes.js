// Saves a message in a Mongo database (messages collection).

// Puts the message in a Redis queue (BullMQ) with support for delay, attempts, backoff.

const express = require('express');
const router = express.Router();
const { enqueueNotification } = require('../queue/queue');
const { Message } = require('../src/models/message');

router.post('/notifications', async (req, res) => {
    try {
        const data = req.body;

        // valid the user send (channel, type,module) - if not - return 400
        if (!data?.channel) return res.status(400).json({ ok: false, error: 'channel is required' });
        if (!data?.module) return res.status(400).json({ ok: false, error: 'module is required' });
        if (!data?.type) return res.status(400).json({ ok: false, error: 'type is required' });

        // המרות למספרים
        const delayMs = Number(data.delayMs) || 0; // How many ms to wait before sending - default - 0
        const attempts = data.attempts ?? 3;   // How many times to try to send if failed - default - 3
        const backoffMs = data.backoffMs != null ? Number(data.backoffMs) : null; // Interval between attempts

        // 1) שמירה ב־DB
        const messageDoc = await Message.create({
            createdBy: data.createdBy || 'system',
            therapistCode: data.therapistCode,
            userCode: data.userCode,
            direction: 'outgoing',
            channel: data.channel,
            module: data.module,
            type: data.type,
            sender: 'noreply@mentalica.com',
            toEmails: data.toEmails,
            toPhones: data.toPhones,
            recipients: data.recipients,
            title: data.title,
            content: data.content,
            templateId: data.templateId,
            payload: data.payload,
            status: 'queued',    /* The message is waiting in the queue to be sent.  */
            priority: data.priority || 'normal',
            meta: data.meta,
            sendAt: delayMs ? new Date(Date.now() + delayMs) : undefined, // אינדיקציה עתידית
        });

        // 2) דחיפה לתור (אם יש Redis)
        const enqueueResult = await enqueueNotification(
            {
                messageId: messageDoc._id.toString(),
                channel: messageDoc.channel,
                type: messageDoc.type,
                toEmails: messageDoc.toEmails,
                toPhones: messageDoc.toPhones,
                payload: messageDoc.payload,
                templateId: messageDoc.templateId,
            },
            {
                delay: delayMs,
                attempts,
                backoff: backoffMs != null
                    ? { type: 'fixed', delay: backoffMs }     // backoff קבוע
                    : { type: 'exponential', delay: 3000 },   // ברירת מחדל: אקספוננציאלי
            }
        );

        res.status(201).json({
            ok: true,
            id: messageDoc._id,
            enqueued: enqueueResult.enqueued,
            jobId: enqueueResult.jobId || null,
        });
    } catch (err) {
        console.error('POST /notifications error:', err);
        res.status(400).json({ ok: false, error: err.message });
    }
});

module.exports = router;
