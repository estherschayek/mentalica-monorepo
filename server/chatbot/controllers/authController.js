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
  let uuid = null; // Declare outside try block for error handling
  const maxRetries = 3;
  let retryCount = 0;
  
  while (retryCount < maxRetries) {
    try {
      console.log("🔵 generateUUID called (attempt " + (retryCount + 1) + ")");
      uuid = await generateUniqueShortUUID(12);
      console.log("✅ Generated UUID:", uuid);
      
      // Build userData object - DO NOT include email field at all to ensure it's undefined (not null)
      // This allows multiple users to have undefined email without conflicts (sparse unique index)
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
        userDeclaration: false,
        organizationId: req.body?.organizationId || undefined,
        // Email field is intentionally omitted - will be undefined, allowing multiple users
        // with undefined email to coexist (sparse unique index handles this correctly)
      };
      
      console.log("📝 Creating user with data:", userData);
      
      // Use new User() and save() to ensure pre-save hook runs and converts any null to undefined
      // IMPORTANT: Don't include email in userData - Mongoose transforms (lowercase, trim) can convert undefined to null
      const user = new User(userData);
      
      // Explicitly remove email field if it exists (Mongoose might have added it as null due to transforms)
      // This MUST happen before save() to prevent the duplicate key error
      if (user.email === null || user.email === '' || user.email === undefined) {
        // Mongoose v8 Document doesn't always expose unset(); use set/delete to remove the field.
        user.set('email', undefined);
        delete user.email;
        if (user._doc) {
          delete user._doc.email;
        }
      }
      
      await user.save({ validateBeforeSave: true });
      console.log("✅ User created successfully:", user._id, user.uuid);

      return res.json({
        success: true,
        uuid: user.uuid,
        showToUser: true,
        nextStep: "completeProfile",
      });
    } catch (err) {
      console.error("❌ Error in generateUUID (attempt " + (retryCount + 1) + "):", err);
      console.error("   Error name:", err.name);
      console.error("   Error message:", err.message);
      
      // Handle duplicate key errors
      if (err.name === 'MongoServerError' && err.code === 11000) {
        // Check if it's a duplicate email or duplicate UUID
        if (err.keyPattern?.email) {
          // Duplicate email error - this happens when there are existing users with email: null
          // The sparse unique index allows multiple undefined but treats multiple null as duplicates
          console.log("⚠️ Duplicate email (null) detected - cleaning up existing null emails...");
          
          try {
            // Use MongoDB native collection to query and update (bypass Mongoose)
            // This ensures we can find and fix users with null email correctly
            const UserCollection = User.collection;
            
            // First, find all users with null email using native MongoDB query
            const usersWithNullEmail = await UserCollection.find({ 
              email: null,
              role: "patient"
            }).toArray();
            console.log(`🔍 Found ${usersWithNullEmail.length} user(s) with null email (direct MongoDB query)`);
            
            // Clean up: Use native MongoDB updateMany to unset email field for all users with null email
            // This allows the sparse unique index to work correctly
            const updateResult = await UserCollection.updateMany(
              { email: null, role: "patient" },
              { $unset: { email: "" } }
            );
            console.log(`✅ Cleaned up ${updateResult.modifiedCount} user(s) with null email`);
            
            // Also try to find and fix any users that might have been created in the same transaction
            // by checking for users created very recently with null email
            const recentUpdateResult = await User.updateMany(
              { 
                email: null, 
                role: "patient",
                createdAt: { $gte: new Date(Date.now() - 60000) } // Last minute
              },
              { $unset: { email: 1 } }
            );
            if (recentUpdateResult.modifiedCount > 0) {
              console.log(`✅ Also cleaned up ${recentUpdateResult.modifiedCount} recently created user(s)`);
            }
            
            // Now retry creating the user
            retryCount++;
            if (retryCount < maxRetries) {
              console.log("   Retrying user creation after cleanup...");
              continue; // Retry with a new UUID
            }
          } catch (cleanupErr) {
            console.error("❌ Error cleaning up null emails:", cleanupErr);
            // Continue with retry logic even if cleanup fails
            retryCount++;
            if (retryCount < maxRetries) {
              continue;
            }
          }
          
          // All retries failed - return error
          console.error("❌ Failed to create user after retries and cleanup");
          return res.status(500).json({ 
            success: false, 
            error: 'Unable to create user account - please try again later',
            details: process.env.NODE_ENV === 'development' ? 'Duplicate email (null) error persists after cleanup' : undefined
          });
        } else if (err.keyPattern?.uuid) {
          // Duplicate UUID - retry with a new one
          console.log("⚠️ Duplicate UUID detected, retrying with new UUID...");
          retryCount++;
          if (retryCount < maxRetries) {
            continue; // Retry with a new UUID
          }
          return res.status(500).json({ 
            success: false, 
            error: 'Unable to generate unique UUID - please try again',
            details: process.env.NODE_ENV === 'development' ? err.stack : undefined
          });
        }
      }
      
      // For other errors, don't retry
      let errorMessage = err.message;
      if (err.name === 'ValidationError') {
        errorMessage = `Validation error: ${Object.keys(err.errors).join(', ')}`;
      }
      
      return res.status(500).json({ 
        success: false, 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? err.stack : undefined
      });
    }
  }
  
  // Should never reach here, but just in case
  return res.status(500).json({ 
    success: false, 
    error: 'Unable to create user after multiple attempts - please try again'
  });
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

exports.updateUserDeclaration = async (req, res) => {
  try {
    const { uuid, userDeclaration, organizationId } = req.body;

    // 1. Validation
    if (!uuid) {
      return res.status(400).json({ success: false, message: "uuid is required" });
    }

    // 2. Atomic Update
    // { new: true } returns the document after the update is applied
    const update = { userDeclaration: userDeclaration };
    if (organizationId !== undefined && organizationId !== null && organizationId !== "") {
      update.organizationId = organizationId;
    }

    const updatedUser = await User.findOneAndUpdate(
      { uuid, role: "patient" },
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // 3. Recalculate status if necessary
    const status = calcProfileStatus(updatedUser);

    return res.json({
      success: true,
      message: "Declaration updated successfully",
      profileComplete: status.profileComplete,
      user: mapUserResponse(updatedUser),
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
