const User = require('../../commonServer/models/User');

class UserController {
  async create(req, res) {
    try {
      const user = await User.create(req.body);
      res.status(201).json({
        success: true,
        message: 'משתמש נוצר בהצלחה',
        data: user
      });
      console.log('User created:', user);
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'משתמש עם כתובת מייל זו כבר קיים במערכת'
        });
      }
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  async getAll(req, res) {
    try {
      const filter = req.query || {};
      const users = await User.find(filter);
      res.status(200).json({
        success: true,
        message: 'משתמשים הוחזרו בהצלחה',
        data: users,
        count: users.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  async getById(req, res) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'משתמש לא נמצא'
        });
      }
      res.status(200).json({
        success: true,
        message: 'משתמש הוחזר בהצלחה',
        data: user
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  async getByEmail(req, res) {
    try {
      const user = await User.findOne({ email: req.query.email });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'משתמש לא נמצא'
        });
      }
      res.status(200).json({
        success: true,
        message: 'משתמש הוחזר בהצלחה',
        data: user
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  async update(req, res) {
    try {
      const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'משתמש לא נמצא לעדכון'
        });
      }
      res.status(200).json({
        success: true,
        message: 'משתמש עודכן בהצלחה',
        data: user
      });
    } catch (error) {
      if (error.name === 'CastError') {
        return res.status(400).json({
          success: false,
          message: 'מזהה משתמש לא תקין'
        });
      }
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'קוד המשתמש כבר קיים במערכת'
        });
      }
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  async delete(req, res) {
    try {
      const user = await User.findByIdAndDelete(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'משתמש לא נמצא למחיקה'
        });
      }
      res.status(200).json({
        success: true,
        message: 'משתמש נמחק בהצלחה',
        data: user
      });
    } catch (error) {
      if (error.name === 'CastError') {
        return res.status(400).json({
          success: false,
          message: 'מזהה משתמש לא תקין'
        });
      }
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new UserController();