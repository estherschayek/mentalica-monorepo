const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Save uploads to /uploads folder
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  }
});

const upload = multer({ storage });

router.post('/image', upload.single('file'), (req, res) => {
  res.json({ imageUrl: `http://localhost:3000/uploads/${req.file.filename}` });
});
const auth = require('../../commonServer/middleware/authMiddleware');
router.get('/protected', auth, (req, res) => {
  res.send(`Hello user ${req.user}`);
});
 

module.exports = router;
