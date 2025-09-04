const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // תיקיית יעד
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`); // שם קובץ ייחודי
  },
});

const upload = multer({ storage });

module.exports = upload;