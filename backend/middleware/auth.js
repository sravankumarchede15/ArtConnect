const jwt = require('jsonwebtoken');

// Verify token and attach user to req
const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not logged in' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Admin only — requires protect to run first
const adminOnly = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Not logged in' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
  next();
};

// Artist or Admin — requires protect to run first
const artistOnly = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Not logged in' });
  if (!['artist', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Artist access only' });
  }
  next();
};

module.exports = { protect, adminOnly, artistOnly };
