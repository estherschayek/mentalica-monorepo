const mongoose = require('mongoose');
const Flow = require('./models/flowModel'); // ודא שזה הנתיב הנכון
require('dotenv').config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await Flow.create({
    id: "flow-test-001",
    name: "התמודדות עם חרדה",
    description: "פלוא לבני נוער עם חרדה חברתית",
    currentStep: "",
    audience: "נוער",
    topic: "חרדה",
    subTopic: "חברתית",
    metadata: {
      createdBy: "therapist-001",
      specialty: "psychology"
    },
    actions: [
      {
        id: "intro",
        type: "message",
        content: { text: "ברוך הבא, נתחיל לדבר על חרדה" }
      }
    ]
  });

  console.log("✅ הוזן פלוא לבדיקה.");
  process.exit();
}

seed();
