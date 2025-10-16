const express = require("express");
require("dotenv").config(); // לרפרש משתני סביבה
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");

require("../../commonServer/db");
const setupHandlebars = require("../src/templates/setupHandlebars");
const { createGateway } = require("../gateway");

const notificationsRoutes = require("../routes/notificationRouter");
// const router = require("./routes/notifications");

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
})();


// app.use("/notification/api", router);

// app.listen(PORT, () => {
//   console.log(`Notification Center running on port ${PORT}`);
// });
//בדיקה פשוטה מהשרת
