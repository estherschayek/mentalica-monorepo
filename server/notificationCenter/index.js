//מתייתר
const path = require("path");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");

require("../commonServer/db");
const setupHandlebars = require("./src/templates/setupHandlebars");

const { createGateway } = require("./gateway");
const notificationsRoutes = require("./routes/notificationRouter");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.set("trust proxy", true);

// for Handlebars (partials) templates - for the render/template
(async () => {
  await setupHandlebars(); // ← חייב לרוץ לפני שמקמפלים תבניות
  /*The routes of the modul */
  app.use("/notification", notificationsRoutes);

  // create HTTP server + gateway and keeping in app
  const server = http.createServer(app);
  const gateway = createGateway ? createGateway(server) : null; // אם יש gateway
  app.set("gateway", gateway);

  server.listen(PORT, () =>
    console.log(`Notification Center listening on http://localhost:${PORT}`)
  );
})();
