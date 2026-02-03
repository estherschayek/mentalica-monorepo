// Authentication controller: handles user registration, login, and user existence check
const User = require("../../commonServer/models/User");
const {mongoose} = require("../../commonServer/db");
const jwt = require("jsonwebtoken");
const sendMail = require("../../commonServer/utils/mailer");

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
        secure: true, // Set to true in production with HTTPS
        sameSite: "none",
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
    // 0) בסיס: ולידציה וסטנדרטיזציה
    let {
      email,
      password,
      phone,
      organisation,
      education,
      consultingMethod,
      languages,
      fullSessionPrice,
      shortSessionPrice,
      videoConsulting,
      manageCallRouter,
      profileImage,
      role = "patient",
      fullName,
      licenseNumber,
      majorSpecialization,
      secondSpecialization,
      yearsOfExperience, //added by refael
     

    } = req.body || {};

    
    if (typeof email === 'string') email = email.trim().toLowerCase();
    // Validate input
    console.log(`🟦 [${reqId}] Step 0: validating input...`);
    if (!email 
      || !password 
      || ! phone
      || !fullName 
      
      ) {
      console.warn(`🟨 [${reqId}] Missing field`);
      return res.status(400).json({
        success: false,
        message: "Field(s) missing",
      });
    }
    // Additional validation for therapists
    if (role === "therapist") {
      if (  ! organisation 
        || ! education 
        || ! yearsOfExperience
        || !consultingMethod 
        || !languages 
        || !fullSessionPrice 
        || !shortSessionPrice 
        || !fullName 
        || !licenseNumber 
        || !majorSpecialization
        || !secondSpecialization) {
        console.warn(`🟨 [${reqId}] Missing therapist fields`);
        return res.status(400).json({
          success: false,
          message: "Therapist details are required",
        });
      }
    }

    // Handle profile image (BASE64 string from client)
    if (profileImage && typeof profileImage === 'string' && profileImage.startsWith('data:image/')) {
      console.log(`🟦 [${reqId}] Profile image received as BASE64 string`);
      // profileImage is already set from req.body, will be saved to DB as BASE64 string
    } else if (profileImage) {
      console.log(`🟦 [${reqId}] Profile image received (format: ${typeof profileImage})`);
    }

    // Check if user already exists
     // 1) בדיקה אם המשתמש קיים
     console.log(`🟦 [${reqId}] Step 1: checking if user exists...`, email);
    const userExists = await User.exists(req.body.email);
    if (userExists) {
      console.warn(`🟨 [${reqId}] User already exists: ${email}`);
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }
   
    // Create new user
    // 2) בניית אובייקט משתמש ושמירה ל-DB
    console.log(`🟦 [${reqId}] Step 2: creating user in DB...`);
    const userData = {
      fullName,
      email,
      phone,
      password,
      profileImage,
      role,
    };
    // Add therapist specific fields if role is therapist
    if (role === "therapist") {
      Object.assign(userData, {
      organisation,
      education,
      yearsOfExperience,
      consultingMethod,
      languages,
      fullSessionPrice,
      shortSessionPrice,
      videoConsulting,
      manageCallRouter,
      licenseNumber,
      majorSpecialization,
      secondSpecialization, 
      });
    }
    const user = new User(userData);

    // Save user to database
    try {
      await user.save();
      console.log(`✅ [${reqId}] User saved. _id=${user._id}`);
    } catch (err) {
      // לכידה מפורשת של שגיאות מונגוס
      if (err?.code === 11000) {
        console.error(`❌ [${reqId}] Duplicate key error on save:`, err.keyValue);
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }
      if (err instanceof mongoose.Error.ValidationError) {
        console.error(`❌ [${reqId}] Mongoose validation error:`, err.message);
        return res.status(400).json({ success: false, message: err.message });
      }
      console.error(`❌ [${reqId}] Error saving user:`, err);
      return res.status(500).json({ success: false, message: 'Database error while saving user' });
    }
    
    // Generate JWT token
     // 3) יצירת JWT והצבת cookie
     console.log(`🟦 [${reqId}] Step 3: issuing JWT and setting cookie...`);
     if (!process.env.JWT_SECRET) {
      console.error(`❌ [${reqId}] Missing JWT_SECRET in env`);
      return res.status(500).json({ success: false, message: 'Server configuration error' });
    }

    
     const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );
    // Set JWT in httpOnly cookie
    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: true, // Set to true in production with HTTPS
      sameSite: "none",
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

      // 4) שליחת מייל
      console.log(`🟦 [${reqId}] Step 4: sending welcome email to ${email}...`);
    const subject = "Registration Successful - Mentalica Platform";
    const title = "Welcome to Mentalica Platform!";
    const message1 = `Hi ${fullName || "User"},\n\nThank you for registering as a ${role}. We're excited to have you on board!`;
    const message2 =`\nIf you have any questions or need assistance, feel free to reach out to our support team.\n\nBest regards,\nMentalica Team`;
    
    try {
      await sendMail(email, subject, { title, fullName, message1, message2});
      console.log(`✅ [${reqId}] Mail sent to ${email}`);
    } catch (err) {
      console.error(`❌ [${reqId}] Error sending mail:`, err);
      throw err;
    }
    // Return success response
        // 5) תגובת הצלחה
        console.log(`✅ [${reqId}] Registration flow completed successfully for ${email}`);
    return res.status(201).json({
      success: true,
      message:
        role === "therapist"
          ? "Therapist registered successfully"
          : "User registered successfully",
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
        manageCallRouter: user.manageCallRouter,
        profileImage: user.profileImage,
        role : user.role,
        fullName: user.fullName,
        licenseNumber: user.licenseNumber,
        majorSpecialization: user.majorSpecialization,
        secondSpecialization: user.secondSpecialization,
      },
    });


  } catch (error) {
       // כל חריג שלא נלכד באחד השלבים
       console.error(`🟥 [${reqId}] Uncaught error in register:`, error);
    return res.status(500).json({
      success: false,
      message: "Server error",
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

    const user = req.user;
 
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
        manageCallRouter: user.manageCallRouter,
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

// Update user profile
exports.updateProfile = async (req, res) => {
  const reqId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  console.log(`🟦 [${reqId}] ▶️ /auth/profile PUT called. body:`, req.body);

  try {
    // Check if user is authenticated (middleware should set req.user)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    const userId = req.user._id;
    console.log(`🟦 [${reqId}] Updating profile for user: ${userId}`);

    // Get update data from request body
    let updateData = { ...req.body };

    // Remove fields that shouldn't be updated via this endpoint
    delete updateData._id;
    delete updateData.createdAt;

    // Handle profile image (BASE64 string from client)
    if (updateData.profileImage && typeof updateData.profileImage === 'string' && updateData.profileImage.startsWith('data:image/')) {
      console.log(`🟦 [${reqId}] Profile image received as BASE64 string`);
      // profileImage is already in updateData from req.body, will be saved to DB as BASE64 string
    } else if (updateData.profileImage === null || updateData.profileImage === '') {
      // Allow removing profile image by setting to null
      updateData.profileImage = null;
      console.log(`🟦 [${reqId}] Profile image removed`);
    } else if (updateData.profileImage) {
      console.log(`🟦 [${reqId}] Profile image received (format: ${typeof updateData.profileImage})`);
    }

    // Validate email format if provided
    if (updateData.email && typeof updateData.email === 'string') {
      updateData.email = updateData.email.trim().toLowerCase();
      
      // Check if email is already taken by another user
      if (updateData.email !== req.user.email) {
        const existingUser = await User.findOne({ 
          email: updateData.email, 
          _id: { $ne: userId } 
        });
        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: "Email is already taken by another user",
          });
        }
      }
    }

    // Validate phone number if provided and different from current
    if (updateData.phone && updateData.phone !== req.user.phone) {
      const existingUser = await User.findOne({ 
        phone: updateData.phone, 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Phone number is already taken by another user",
        });
      }
    }

    // Convert string numbers to actual numbers
    if (updateData.fullSessionPrice && typeof updateData.fullSessionPrice === 'string') {
      updateData.fullSessionPrice = parseFloat(updateData.fullSessionPrice);
    }
    if (updateData.shortSessionPrice && typeof updateData.shortSessionPrice === 'string') {
      updateData.shortSessionPrice = parseFloat(updateData.shortSessionPrice);
    }
    if (updateData.yearsOfExperience && typeof updateData.yearsOfExperience === 'string') {
      updateData.yearsOfExperience = parseInt(updateData.yearsOfExperience);
    }

    // Convert boolean strings to actual booleans
    if (updateData.videoConsulting !== undefined) {
      updateData.videoConsulting = updateData.videoConsulting === true || updateData.videoConsulting === 'true';
    }

    // Handle languages array (if it comes as string, split it)
    if (updateData.languages && typeof updateData.languages === 'string') {
      updateData.languages = updateData.languages.split(',').map(lang => lang.trim()).filter(lang => lang);
    }

    console.log(`🟦 [${reqId}] Processed update data:`, updateData);

    // Update user in database
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { 
        new: true, // Return updated document
        runValidators: true // Run mongoose validators
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    console.log(`✅ [${reqId}] Profile updated successfully for user: ${userId}`);

    // Return updated user data (excluding password)
    const responseUser = {
      email: updatedUser.email,
      phone: updatedUser.phone,
      organisation: updatedUser.organisation,
      education: updatedUser.education,
      yearsOfExperience: updatedUser.yearsOfExperience,
      consultingMethod: updatedUser.consultingMethod,
      languages: updatedUser.languages,
      fullSessionPrice: updatedUser.fullSessionPrice,
      shortSessionPrice: updatedUser.shortSessionPrice,
      videoConsulting: updatedUser.videoConsulting,
      profileImage: updatedUser.profileImage,
      role: updatedUser.role,
      fullName: updatedUser.fullName,
      licenseNumber: updatedUser.licenseNumber,
      majorSpecialization: updatedUser.majorSpecialization,
      secondSpecialization: updatedUser.secondSpecialization,
    };

    return res.json({
      success: true,
      message: "Profile updated successfully",
      user: responseUser,
    });

  } catch (error) {
    console.error(`❌ [${reqId}] Error in updateProfile:`, error);
    
    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: validationErrors,
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `${field} is already taken`,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};