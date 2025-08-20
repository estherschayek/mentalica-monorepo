import User from '../models/userModel.js';

export const createUser = async (req, res) => {
  try {
    const { name, email, gender, birthYear, ip } = req.body;
    const user = await User.create({ name, email, gender, birthYear, ip });
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserByIP = async (req, res) => {
  try {
    const user = await User.findOne({ ip: req.params.ip });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
