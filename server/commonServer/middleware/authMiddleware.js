// Middleware to verify JWT token from cookies and extract user ID
const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const token = req.cookies.auth_token;
  console.log("Token from cookies:", token);
  if (!token) return res.status(401).json({ msg: 'No token provided' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ msg: 'Invalid token' });
  }
}

module.exports = authMiddleware;
