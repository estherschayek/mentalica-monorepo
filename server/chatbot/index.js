require('dotenv').config();
require('module-alias/register');
const express = require('express');
const mongoose = require('mongoose');

const app = express();


// Middleware
app.use(express.json());

// התחברות למונגו
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

const connection = mongoose.connection;
connection.on('error', console.error.bind(console, 'connection error:'));
connection.once('open', function() {
  console.log('Connected to MongoDB');
});

// ייבא את ה-routes שלך
const authRoutes = require('./routes/authRoutes'); // לדוגמה
app.use('/api', authRoutes);

// פתיחת השרת
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});