// Middleware to verify JWT token from cookies and extract user ID
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const User = require('../models/User');

async function authMiddleware(req, res, next) {
async function authMiddleware(req, res, next) {
  const token = req.cookies.auth_token;
  console.log("Token from cookies:", token);
  if (!token) return res.status(401).json({ msg: '🛑 No token provided' });
  if (!token) return res.status(401).json({ msg: '🛑 No token provided' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded._id);
    req.user = user; // Attach user to request object
    next();
  } catch (err) {
    res.status(403).json({ success: false, error: '❌ Authentication failed' });
    res.status(403).json({ success: false, error: '❌ Authentication failed' });
  }
}

module.exports = authMiddleware;
