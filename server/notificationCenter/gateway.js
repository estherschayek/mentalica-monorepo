const { Server } = require('socket.io');

function createGateway(httpServer) {
    const io = new Server(httpServer, {
        cors: { origin: '*' }
    });

    io.on('connection', (socket) => {
        console.log('client connected', socket.id);
        socket.on('disconnect', () => console.log('client disconnected', socket.id));
    });

    // פונקציה פשוטה לשליחת אירוע סטטוס לכל הלקוחות
    function notifyStatus(messageId, status) {
        io.emit('message-status', { messageId, status, at: new Date().toISOString() });
    }

    return { io, notifyStatus };
}

module.exports = { createGateway };
