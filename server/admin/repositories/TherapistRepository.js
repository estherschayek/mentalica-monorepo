
const User = require("../../commonServer/models/User");

class TherapistRepository {
  async create(data) {
    try {
      // מבטיחה שהמטפל יישמר עם role = "therapist"
      data.role = "therapist";
      return await User.create(data);
    } catch (error) {
      if (error.code === 11000) {
        throw new Error("מטפל עם פרטים אלו כבר קיים במערכת");
      }
      throw new Error(`שגיאה ביצירת מטפל: ${error.message}`);
    }
  }

  async findAll(filter = {}) {
    try {
      // מחזירה רק משתמשים שהם מטפלים
      return await User.find({ role: "therapist", ...filter });
    } catch (error) {
      throw new Error(`שגיאה בחיפוש מטפלים: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      const therapist = await User.findOne({ _id: id, role: "therapist" });
      if (!therapist) throw new Error("מטפל לא נמצא");
      return therapist;
    } catch (error) {
      if (error.name === "CastError") {
        throw new Error("מזהה מטפל לא תקין");
      }
      throw new Error(`שגיאה בחיפוש מטפל: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      const updated = await User.findOneAndUpdate(
        { _id: id, role: "therapist" },
        data,
        { new: true }
      );
      if (!updated) throw new Error("מטפל לא נמצא לעדכון");
      return updated;
    } catch (error) {
      if (error.name === "CastError") {
        throw new Error("מזהה מטפל לא תקין");
      }
      if (error.code === 11000) {
        throw new Error("קיים מטפל עם פרטים אלו במערכת");
      }
      throw new Error(`שגיאה בעדכון מטפל: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const deleted = await User.findOneAndDelete({ _id: id, role: "therapist" });
      if (!deleted) throw new Error("מטפל לא נמצא למחיקה");
      return deleted;
    } catch (error) {
      if (error.name === "CastError") {
        throw new Error("מזהה מטפל לא תקין");
      }
      throw new Error(`שגיאה במחיקת מטפל: ${error.message}`);
    }
  }
}

module.exports = new TherapistRepository();