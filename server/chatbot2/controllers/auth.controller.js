// server/controllers/auth.controller.js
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
  const { email, fullName, nickname, gender, birthYear, language, languages } = body;

  user.fullName =
    String(fullName || "").trim() ||
    String(user.fullName || "").trim() ||
    String(nickname || "").trim() ||
    "User";

  if (email) user.email = String(email).trim().toLowerCase();
  if (nickname !== undefined) user.nickname = String(nickname || "").trim();
  if (gender !== undefined) user.gender = gender ?? null;
  if (birthYear !== undefined) user.birthYear = birthYear ? Number(birthYear) : null;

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
    const uuid = await generateUniqueShortUUID(12);

    const user = await User.create({
      uuid,
      role: "patient",
      fullName: "User",
      nickname: "",
      gender: null,
      birthYear: null,
      preferredLanguage: "",
      languages: [],
      ipAddress: req.body?.ipAddress || null,
    });

    return res.json({
      success: true,
      uuid: user.uuid,
      showToUser: true,
      nextStep: "completeProfile",
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================================================
   3) Send UUID by Email
====================================================== */
exports.sendUUIDByEmail = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const uuid = String(req.body?.uuid || "").trim();

    if (!email || !uuid) {
      return res.status(400).json({ success: false, message: "email and uuid are required" });
    }

    let user = await User.findOne({ uuid, role: "patient" });
    if (!user) {
      user = await User.create({ uuid, role: "patient", fullName: "User" });
    }

    user.email = email;
    if (!user.fullName) user.fullName = user.nickname || "User";
    await user.save();

    const info = await sendMail(email, "הקוד שלך", {
      title: "זה הקוד האישי שלך",
      fullName: user.fullName,
      message1: "זהו קוד הזיהוי שלך:",
      message2: "שמרי אותו כדי להתחבר גם ממכשיר אחר.",
      code: uuid,
    });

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
    return res.status(500).json({ success: false, error: err.message });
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
