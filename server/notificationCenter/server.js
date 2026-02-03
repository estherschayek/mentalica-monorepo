const express = require("express");
require("dotenv").config(); // לרפרש משתני סביבה
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");
const sendRoutes = require("./src/routes/index");
require("../commonServer/db");
const setupHandlebars = require("./src/templates/setupHandlebars");
const { createGateway } = require("./gateway");

const notificationsRoutes = require("./src/routes/notifications");

const { register } = require("./src/metrics/metrics");
const httpMetrics = require("http");
const { createClient } = require("redis");
const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || "localhost", // אם לא קיים משתנה סביבה
    port: process.env.REDIS_PORT || 6379
  }
});

redisClient.on("error", (err) => console.error("❌ Redis error:", err));
redisClient.on("connect", () => console.log("✅ Connected to Redis successfully"));

(async () => {
  await redisClient.connect();
})();



const app = express();
const PORT = process.env.PORT || 3000;




const corsOptions = {
  origin: ["http://localhost:5173"], // אפשר גם RegExp אם צריך
  credentials: true, // אם יש cookies/credentials מצד הלקוח
  methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// לפתור preflight:
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));  

app.use(express.json());
app.use(morgan("dev"));
app.set("trust proxy", true);

// for Handlebars (partials) templates - for the render/template
(async () => {
  await setupHandlebars(); // ← חייב לרוץ לפני שמקמפלים תבניות

  // בדיקת חיים
  app.get("/notification/api/hello", (_req, res) =>
    res.json({ message: "Hello from Notification Center!" })
  );

  app.use("/notification/api", notificationsRoutes);

  // create HTTP server + gateway and keeping in app
  const server = http.createServer(app);
  const gateway = createGateway ? createGateway(server) : null; // אם יש gateway
  app.set("gateway", gateway);

  // חשוב: להאזין על כל האינטרפייסים בתוך קונטיינר
  server.listen(PORT, "0.0.0.0", () =>
    console.log(`Notification Center listening on http://localhost:${PORT}`)
  );
  server.on("error", (e) => console.error("[server.listen] error:", e));
  // -------------------
  // metrics server
  httpMetrics.createServer(async (req, res) => {
    if (req.url === "/metrics") {
      res.setHeader("Content-Type", register.contentType);
      res.end(await register.metrics());
    } else {
      res.statusCode = 404;
      res.end("Not Found");
    }
  }).listen(9100, () => console.log("[metrics] API metrics running on :9100"));
  // -------------------

})();

//משימה 4
app.use('/send', sendRoutes);
// app.listen(3000, () => console.log('Server running on port 3000'));


