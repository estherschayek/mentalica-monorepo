// Saves the message in the database and puts it into a queue

const express = require('express');
const router = express.Router();
const { enqueueNotification } = require('../queue/notifications.queue');
const { Message } = require('../src/models/message'); // עדכני את הנתיב המדויק למודל שלך

/**
 * POST /notifications
 * 1) שומר מסמך Message ב-Mongo
 * 2) דוחף משימה לתור (אם יש Redis_URL)
 */
router.post('/notifications', async (req, res) => {
    try {
        const data = req.body;

        // 1) שמירה ב-DB (status מתחיל כ-queued)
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
            status: 'queued',
            priority: data.priority || 'normal',
            meta: data.meta,
            sendAt: data.delayMs ? new Date(Date.now() + data.delayMs) : undefined,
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
                // אפשר להוסיף עוד שדות שה-worker יצטרך
            },
            {
                delay: data.delayMs || 0,
                attempts: data.attempts ?? 3,
                backoff: data.backoffMs != null
                    ? { type: 'fixed', delay: data.backoffMs }
                    : { type: 'exponential', delay: 3000 },
            }
        );

        return res.status(201).json({
            ok: true,
            id: messageDoc._id,
            enqueued: enqueueResult.enqueued,
            jobId: enqueueResult.jobId || null,
        });
    } catch (err) {
        console.error('POST /notifications error:', err);
        return res.status(400).json({ ok: false, error: err.message });
    }
});

module.exports = router;
