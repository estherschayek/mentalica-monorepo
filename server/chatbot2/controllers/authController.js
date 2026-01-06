// server/controllers/authController.js
const User = require("../../commonServer/models/User");
const sendMail = require("../../commonServer/utils/mailer");
const { calcProfileStatus, mapUserResponse } = require("../../commonServer/utils/profile.utils");

/* ======================================================
   UUID helpers
====================================================== */
function generateShortUUID(length = 12) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

async function generateUniqueShortUUID(length = 12) {
  for (let i = 0; i < 10; i++) {
    const code = generateShortUUID(length);
    const exists = await User.exists({ uuid: code, role: "patient" });
    if (!exists) return code;
  }
  return generateShortUUID(length);
}

/* ======================================================
   Shared helpers
====================================================== */
async function resolveUserByUUID(uuid) {
  if (!uuid) {
    return { exists: false, nextStep: "selectLanguage" };
  }

  const user = await User.findOne({ uuid, role: "patient" });
  if (!user) {
    return { exists: false, nextStep: "selectLanguage" };
  }

  const status = calcProfileStatus(user);

  return {
    exists: true,
    nextStep: status.profileComplete ? "topic" : "completeProfile",
    profileComplete: status.profileComplete,
    missingFields: status.missingFields,
    user: mapUserResponse(user),
  };
}

function applyProfileUpdates(user, body = {}) {
  const { email, fullName, nickname, gender, birthYear, language, languages, organizationId } = body;

  user.fullName =
    String(fullName || "").trim() ||
    String(user.fullName || "").trim() ||
    String(nickname || "").trim() ||
    "User";

  if (email) user.email = String(email).trim().toLowerCase();
  if (nickname !== undefined) user.nickname = String(nickname || "").trim();
  if (gender !== undefined) user.gender = gender ?? null;
  if (birthYear !== undefined) user.birthYear = birthYear ? Number(birthYear) : null;
  
  // Handle organizationId (can be string or ObjectId)
  if (organizationId !== undefined && organizationId !== null) {
    user.organizationId = organizationId;
  }

  const lang =
    String(language || "").trim() ||
    (Array.isArray(languages) && languages.length ? String(languages[0]).trim() : "");

  if (lang) {
    user.preferredLanguage = lang;
    user.languages = [lang];
  } else if (Array.isArray(languages) && languages.length) {
    user.languages = languages;
    user.preferredLanguage = String(languages[0] || "").trim();
  }
}

/* ======================================================
   0/1) Init & Identify (same logic)
====================================================== */
exports.init = async (req, res) => {
  try {
    const uuid = String(req.body?.uuid || "").trim();
    const result = await resolveUserByUUID(uuid);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

exports.identifyUUID = exports.init;

/* ======================================================
   2) Generate UUID
====================================================== */
exports.generateUUID = async (req, res) => {
  try {
    console.log("🔵 generateUUID called");
    const uuid = await generateUniqueShortUUID(12);
    console.log("✅ Generated UUID:", uuid);
    
    const userData = {
      uuid,
      role: "patient",
      fullName: "User",
      nickname: "",
      gender: null,
      birthYear: null,
      preferredLanguage: "he", // Use default value instead of empty string
      languages: [],
      ipAddress: req.body?.ipAddress || null,
      // Don't set email field - let it be undefined (not null) to avoid unique index conflicts
      // Email will be set later when user provides it
    };
    
    console.log("📝 Creating user with data:", userData);
    
    const user = await User.create(userData);
    console.log("✅ User created successfully:", user._id, user.uuid);

    return res.json({
      success: true,
      uuid: user.uuid,
      showToUser: true,
      nextStep: "completeProfile",
    });
  } catch (err) {
    console.error("❌ Error in generateUUID:", err);
    console.error("   Error name:", err.name);
    console.error("   Error message:", err.message);
    console.error("   Error stack:", err.stack);
    
    // Provide more detailed error information
    let errorMessage = err.message;
    if (err.name === 'ValidationError') {
      errorMessage = `Validation error: ${Object.keys(err.errors).join(', ')}`;
    } else if (err.name === 'MongoServerError' && err.code === 11000) {
      // Check if it's a duplicate email (null) or duplicate UUID
      if (err.keyPattern?.email) {
        // Duplicate email (null) - try to find existing user and return it
        console.log("⚠️ Duplicate email (null) detected, trying to find existing user");
        try {
          const existingUser = await User.findOne({ uuid, role: "patient" });
          if (existingUser) {
            console.log("✅ Found existing user:", existingUser._id);
            return res.json({
              success: true,
              uuid: existingUser.uuid,
              showToUser: true,
              nextStep: "completeProfile",
            });
          }
        } catch (findErr) {
          console.error("❌ Error finding existing user:", findErr);
        }
        errorMessage = 'User creation conflict - please try again';
      } else {
        errorMessage = 'Duplicate UUID - please try again';
      }
    }
    
    return res.status(500).json({ 
      success: false, 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
};

/* ======================================================
   3) Send UUID by Email
====================================================== */
exports.sendUUIDByEmail = async (req, res) => {
  try {
    console.log("🔵 sendUUIDByEmail called");
    const email = String(req.body?.email || "").trim().toLowerCase();
    const uuid = String(req.body?.uuid || "").trim();

    console.log("📧 Email:", email);
    console.log("🔑 UUID:", uuid);

    if (!email || !uuid) {
      return res.status(400).json({ success: false, message: "email and uuid are required" });
    }

    let user = await User.findOne({ uuid, role: "patient" });
    if (!user) {
      console.log("📝 Creating new user with UUID:", uuid);
      // Don't include email field when creating - it will be set later
      user = await User.create({ 
        uuid, 
        role: "patient", 
        fullName: "User",
        preferredLanguage: "he"
      });
    }

    user.email = email;
    if (!user.fullName) user.fullName = user.nickname || "User";
    await user.save();
    console.log("✅ User saved:", user._id);

    console.log("📨 Attempting to send email to:", email);
    const info = await sendMail(email, "הקוד שלך", {
      title: "זה הקוד האישי שלך",
      fullName: user.fullName,
      message1: "זהו קוד הזיהוי שלך:",
      message2: "שמרי אותו כדי להתחבר גם ממכשיר אחר.",
      code: uuid,
    });
    console.log("✅ Email sent successfully:", info?.messageId);

    return res.json({
      success: true,
      nextStep: "topic",
      user: mapUserResponse(user),
      messageId: info?.messageId,
      accepted: info?.accepted,
      rejected: info?.rejected,
      response: info?.response,
    });
  } catch (err) {
    console.error("❌ Error in sendUUIDByEmail:", err);
    console.error("   Error name:", err.name);
    console.error("   Error message:", err.message);
    console.error("   Error stack:", err.stack);
    
    return res.status(500).json({ 
      success: false, 
      error: err.message,
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
};

/* ======================================================
   4) Login with UUID
====================================================== */
exports.loginWithUUID = async (req, res) => {
  try {
    const uuid = String(req.body?.uuid || "").trim();
    if (!uuid) {
      return res.status(400).json({ success: false, message: "uuid is required" });
    }

    const user = await User.findOne({ uuid, role: "patient" });
    if (!user) {
      return res.status(404).json({ success: false, message: "UUID not found" });
    }

    const status = calcProfileStatus(user);

    return res.json({
      success: true,
      nextStep: status.profileComplete ? "topic" : "completeProfile",
      profileComplete: status.profileComplete,
      missingFields: status.missingFields,
      user: mapUserResponse(user),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================================================
   5) Complete Profile
====================================================== */
exports.completeProfile = async (req, res) => {
  try {
    const uuid = String(req.body?.uuid || "").trim();
    if (!uuid) {
      return res.status(400).json({ success: false, message: "uuid is required" });
    }

    let user = await User.findOne({ uuid, role: "patient" });
    if (!user) {
      user = new User({ uuid, role: "patient", fullName: "User" });
    }

    applyProfileUpdates(user, req.body);
    await user.save();

    const status = calcProfileStatus(user);

    return res.json({
      success: true,
      nextStep: "askSendEmail",
      profileComplete: status.profileComplete,
      missingFields: status.missingFields,
      user: mapUserResponse(user),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================================================
   6) Update Profile
====================================================== */
exports.updateProfile = async (req, res) => {
  try {
    const uuid = String(req.body?.uuid || "").trim();
    if (!uuid) {
      return res.status(400).json({ success: false, message: "uuid is required" });
    }

    const user = await User.findOne({ uuid, role: "patient" });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    applyProfileUpdates(user, req.body);
    await user.save();

    const status = calcProfileStatus(user);

    return res.json({
      success: true,
      nextStep: status.profileComplete ? "topic" : "completeProfile",
      profileComplete: status.profileComplete,
      missingFields: status.missingFields,
      user: mapUserResponse(user),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================================================
   7) Get Profile
====================================================== */
exports.getProfile = async (req, res) => {
  try {
    const uuid = String(req.body?.uuid || "").trim();
    if (!uuid) {
      return res.status(400).json({ success: false, message: "uuid is required" });
    }

    const user = await User.findOne({ uuid, role: "patient" });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      user: mapUserResponse(user),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
