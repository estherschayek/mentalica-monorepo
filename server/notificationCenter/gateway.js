const { Server } = require("socket.io");

function createGateway(httpServer) {
  // Read allowed origins from environment variable, default to localhost for development
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
    : ["http://localhost:3000"];
  const io = new Server(httpServer, {
    cors: { origin: allowedOrigins },
  });

  io.on("connection", (socket) => {
    console.log("client connected", socket.id);
    socket.on("disconnect", () =>
      console.log("client disconnected", socket.id)
    );
  });

  // Simple function to send status event to all clients
  function notifyStatus(messageId, status) {
    io.emit("message-status", {
      messageId,
      status,
      at: new Date().toISOString(),
    });
  }

  return { io, notifyStatus };
}

module.exports = { createGateway };
