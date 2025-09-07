// Authentication controller: handles user registration, login, and user existence check
const User = require("../../commonServer/models/User");
const mongoose = require("mongoose"); 
const jwt = require("jsonwebtoken");
const sendMail = require("../../commonServer/utils/mailer");
const path = require("path");
// Docker: shared היא אחות של trainer → ../../
// Local: shared היא בתיקיית האב → ../../..
const sharedPath = path.join(__dirname, "../../shared/validationSchemas/usersSchemas");
const { therapistSchema, userSchema } = require(path.join(sharedPath));

// Check if user exists by email
exports.checkUserExists = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }
    const exists = await User.exists(email);
    return res.json({
      success: true,
      exists,
    });
  } catch (error) {
    console.error("Error in checkUserExists:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Login therapist (by email, sends verification code and returns JWT)
exports.loginTherapist = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }
    // Find therapist by email
    const therapist = await User.findOne({
      email: email.toLowerCase(),
      role: "therapist",
    });
    if (!therapist) {
      return res.status(401).json({
        success: false,
        message: "Therapist not found",
      });
    }

    // If password is provided, validate it
    if (password) {
      const isPasswordValid = await therapist.validatePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Invalid password",
        });
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: therapist._id,
        role: therapist.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // If password was provided and valid, return user data immediately
    if (password) {
      // Set JWT in httpOnly cookie
      res.cookie('auth_token', token, {
        httpOnly: true,
        secure: false, // Set to true in production with HTTPS
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
          email: therapist.email,
          role: therapist.role,
          fullName: therapist.fullName,
          specialization: therapist.specialization,
          profileImage: therapist.profileImage
        }
      });
    }

    // If no password, send OTP (existing behavior)
    // Send verification code (should call sendCode API)
    // await sendVerificationCode(email); // Uncomment and implement if needed
    return res.status(200).json({
      success: true,
      message: "Verification code sent to email",
      requiresOTP: true,
    });
  } catch (error) {
    console.error("Error in loginTherapist:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};





// Register new user (therapist or patient)
exports.register = async (req, res) => {
  
  const reqId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  console.log(`🟦 [${reqId}] ▶️ /auth/register called. raw body:`, req.body);
  
  try {
    
     // בוחרים סכמת ולידציה לפי role
    const schema = req.body.role === "therapist" ? therapistSchema : userSchema;
   
    // ולידציה של הנתונים
    const parsedData = schema.parse(req.body);
    parsedData.email = parsedData.email.trim().toLowerCase();

    // טיפול בפרופיל תמונה אם קיים
    if (req.file) parsedData.profileImage = req.file.path;

    // בדיקה אם המשתמש כבר קיים
    if (await User.exists(parsedData.email)) {
      console.warn(`🟨 [${reqId}] User already exists: ${parsedData.email}`);
      return res.status(400).json({ success: false, message: "User with this email already exists" });
    }
  
    // יצירת המשתמש ושמירה
    const user = new User(parsedData);
    await user.save();
    console.log(`✅ [${reqId}] User saved: ${user._id}`);

    // יצירת JWT
    if (!process.env.JWT_SECRET) throw new Error("Missing JWT_SECRET in env");
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "24h" });
    res.cookie("auth_token", token, { httpOnly: true, sameSite: "lax", secure: false, // Set to true in production with HTTPS
     maxAge: 24 * 60 * 60 * 1000 });

    // שליחת מייל
    console.log(`🟦 [${reqId}] Step : sending welcome email to ${parsedData.email}...`);
    const subject = "Registration Successful - Mentalica Platform";
    const title = "Welcome to Mentalica Platform!";
    const fullName = parsedData.fullName;
    const message1 = `Hi ${parsedData.fullName || "User"},\n\nThank you for registering as a ${parsedData.role}. We're excited to have you on board!`;
    const message2 =`\nIf you have any questions or need assistance, feel free to reach out to our support team.\n\nBest regards,\nMentalica Team`;
    
    try {
      await sendMail(parsedData.email, subject, { title, fullName , message1, message2});
      console.log(`✅ [${reqId}] Mail sent to ${parsedData.email}`);
    } catch (err) {
      console.error(`❌ [${reqId}] Error sending mail:`, err);
      throw err;
    }
    // Return success response
        // 5) תגובת הצלחה
     // תגובת הצלחה
     return res.status(201).json({ success: true, message: `${parsedData.role} registered successfully`, user });


  } catch (err) {
       // כל חריג שלא נלכד באחד השלבים
       console.error(`🟥 [${reqId}] Register error:`, err);
       const errors = err.errors ? err.errors.map(e=>e.message): [err.message];
       return res.status(400).json({
      success: false,
      message: errors,
    });
  }
};


// Logout user (clear cookie)
exports.logout = async (req, res) => {
  try {
    // Clear the auth cookie
    res.clearCookie('auth_token');
    // // שליחת מייל לאחר התנתקות
    // const userEmail = req.user?.email; // הנח שהאימייל של המשתמש זמין ב-req.user
    // if (userEmail) {
    //   const subject = "Logout Notification";
    //   const text = `Hi,\n\nYou have successfully logged out from your account.\n\nIf this wasn't you, please contact support immediately.`;
    //   await sendMail(userEmail, subject, text);
    // }
    return res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Error in logout:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Get current user (check authentication)
exports.getCurrentUser = async (req, res) => {
  try {
    // req.user should be set by auth middleware
    if (!req.user) {
      return res.status(401).json({
        success: false,
        authenticated: false,
        message: "Not authenticated",
      });
    }

    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        authenticated: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      authenticated: true,
      user: {
        email: user.email,
        password:user.password,
        phone: user.phone,
        organisation: user.organisation,
        education: user.education,
        consultingMethod: user.consultingMethod,
        languages: user.languages,
        fullSessionPrice: user.fullSessionPrice,
        shortSessionPrice: user.shortSessionPrice,
        videoConsulting: user.videoConsulting,
        profileImage: user.profileImage,
        role : user.role,
        fullName: user.fullName,
        licenseNumber: user.licenseNumber,
        majorSpecialization: user.majorSpecialization,
        secondSpecialization: user.secondSpecialization,
        
      },
    });
  } catch (error) {
    console.error("Error in getCurrentUser:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
