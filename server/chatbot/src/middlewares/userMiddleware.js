import User from '../models/userModel.js';

export const check = async (req, res, next) => {
  const ip = req.ip;
  const user = await User.findOne({ ip });
  if (!user) {
    return res.status(401).json({ message: 'New user, please register' });
  }
  req.user = user;
  next();
};
