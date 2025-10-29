const User = require("../../commonServer/models/User");
const Chat = require("../../commonServer/models/Chat");
const Router = require("../../commonServer/models/Router");
const OtpCode = require("../../commonServer/models/OtpCode");
const sendMail = require("../../commonServer/utils/mailer");
const emailService = require("../services/emailService");
const therapistService = require("../services/therapistService");
const conversationService = require("../services/conversationService");
const aiService = require("../services/aiService");

/**
 * Send OTP code to user's email
 * POST /api/chat/send-otp
 * Body: { email }
 */

exports.sendOTP = async (req, res) => {
  console.log("🔹 sendOTP called"); // פונקציה נקראה

  try {
    const { email } = req.body;
    console.log("Received email:", email);

    if (!email) {
      console.log("❌ No email provided");
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    console.log("Checking if user exists in DB...");
    // Check if user exists (must be registered as patient)
    const userExists = await User.findOne({ 
      email: email.toLowerCase(), 
      role: "patient" 
    });
    console.log("userExists:", userExists);

    if (!userExists) {
      console.log("User not found, requires registration");
      return res.json({
        success: true,
        requiresRegistration: true,
        message: "User not found. Registration required.",
      });
    } else {
      console.log("User found, generating OTP");

      // Generate 6-digit OTP code
      const code = Math.floor(500000 + Math.random() * 900000).toString();
      console.log("Generated OTP code:", code);

      // Set expiration time (10 minutes)
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      console.log("OTP expires at:", expiresAt);

      console.log("Saving OTP to DB...");
      // Save or update OTP in database
      await OtpCode.findOneAndUpdate(
        { email: email.toLowerCase() },
        { 
          email: email.toLowerCase(), 
          code, 
          expiresAt 
        },
        { upsert: true, new: true }
      );
      console.log("OTP saved successfully");

      console.log("Sending OTP email...");
      // Send email with OTP code
      await sendMail(
        email,
        "קוד אימות - Mentalica",
        {
          title: "קוד האימות שלך",
          fullName: "",
          message1: "שלום! ברוך הבא ל-Mentalica.",
          message2: "הקוד שלך תקף ל-10 דקות:",
          code: code,
          buttonText: null,
          buttonLink: null,
        }
      );
      console.log("Email sent successfully");

      return res.json({
        success: true,
        message: "OTP code sent to email",
      });
    }

  } catch (error) {
    console.error("Error sending OTP:", error);
    return res.status(500).json({
      success: false,
      message: "Error sending OTP code",
      error: error.message,
    });
  }
};

// exports.sendOTP = async (req, res) => {
//   try {
//     const { email } = req.body;

//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is required",
//       });
//     }
    

//     // Check if user exists (must be registered as patient)
//     const userExists = await User.findOne({ 
//       email: email.toLowerCase(), 
//       role: "patient" 
//     });
// console.log("userExists:", userExists);
//     if (!userExists) {
//       return res.json({
//         success: true,
//         requiresRegistration: true,
//         message: "User not found. Registration required.",
//       });
//     }
//     else{

//     // Generate 6-digit OTP code
//     const code = Math.floor(500000 + Math.random() * 900000).toString();
    
//     // Set expiration time (10 minutes)
//     const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

//     // Save or update OTP in database
//     await OtpCode.findOneAndUpdate(
//       { email: email.toLowerCase() },
//       { 
//         email: email.toLowerCase(), 
//         code, 
//         expiresAt 
//       },
//       { upsert: true, new: true }
//     );

//     // Send email with OTP code
//     await sendMail(
//       email,
//       "קוד אימות - Mentalica",
//       {
//         title: "קוד האימות שלך",
//         fullName: "",
//         message1: "שלום! ברוך הבא ל-Mentalica.",
//         message2: "הקוד שלך תקף ל-10 דקות:",
//         code: code,
//         buttonText: null,
//         buttonLink: null,
//       }
//     );

//     return res.json({
//       success: true,
//       message: "OTP code sent to email",
//     });
//     }


//   } catch (error) {
//     console.error("Error sending OTP:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Error sending OTP code",
//       error: error.message,
//     });
//   }
// };

/**
 * Register new user
 * POST /api/chat/register
 * Body: { email, phone, fullName, gender, birthYear }
 */
exports.registerUser = async (req, res) => {
  try {
    const { email, phone, fullName, gender, birthYear } = req.body;

    // Validate required fields
    if (!email || !phone || !fullName || !gender || !birthYear) {
      return res.status(400).json({
        success: false,
        message: "All fields are required: email, phone, fullName, gender, birthYear",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Check if phone already exists
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: "User with this phone number already exists",
      });
    }

    // Create new patient
    const newUser = await User.create({
      email: email.toLowerCase(),
      phone,
      fullName,
      role: "patient",
      gender,
      birthYear: parseInt(birthYear),
    });

    return res.json({
      success: true,
      message: "User registered successfully",
      user: {
        id: newUser._id,
        email: newUser.email,
        phone: newUser.phone,
        fullName: newUser.fullName,
        gender: newUser.gender,
        birthYear: newUser.birthYear,
      },
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return res.status(500).json({
      success: false,
      message: "Error registering user",
      error: error.message,
    });
  }
};

/**
 * Verify OTP code and identify user
 * POST /api/chat/verify-otp
 * Body: { email, code }
 */
exports.verifyOTP = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: "Email and code are required",
      });
    }

    // Find OTP code
    const otpRecord = await OtpCode.findOne({ 
      email: email.toLowerCase(),
      code: code.toString()
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification code",
      });
    }

    // Check if OTP is expired
    if (new Date() > otpRecord.expiresAt) {
      await OtpCode.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        success: false,
        message: "Verification code has expired",
      });
    }

    // Check if user exists (must exist after registration flow)
    let user = await User.findOne({ email: email.toLowerCase(), role: "patient" });
    
    if (!user) {
      await OtpCode.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        success: false,
        message: "User not found. Please register first.",
      });
    }

    // Load chat history
    const lastChat = await Chat.findOne({ 
      user_id: user._id,
      status: { $in: ["active", "ended"] }
    }).sort({ start_time: -1 });

    // Delete used OTP
    await OtpCode.deleteOne({ _id: otpRecord._id });

    return res.json({
      success: true,
      isReturning: lastChat ? true : false,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        fullName: user.fullName,
        gender: user.gender,
        birthYear: user.birthYear,
      },
      lastChat: lastChat ? {
        id: lastChat._id,
        topic: lastChat.topic,
        router_used: lastChat.router_used,
        start_time: lastChat.start_time,
      } : null,
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res.status(500).json({
      success: false,
      message: "Error verifying code",
      error: error.message,
    });
  }
};

/**
 * Legacy identify user endpoint (kept for backwards compatibility)
 * POST /api/chat/identify
 * Body: { email?, fullName?, gender?, birthYear?, ipAddress }
 */
exports.identifyUser = async (req, res) => {
  try {
    const { email, fullName, gender, birthYear, ipAddress } = req.body;

    // Check if returning user by IP (legacy support)
    if (ipAddress) {
      const existingUser = await User.findOne({ ipAddress, role: "patient" });
      if (existingUser) {
        // Load last chat history
        const lastChat = await Chat.findOne({ 
          user_id: existingUser._id,
          status: { $in: ["active", "ended"] }
        }).sort({ start_time: -1 });

        return res.json({
          success: true,
          isReturning: true,
          user: {
            id: existingUser._id,
            email: existingUser.email,
            fullName: existingUser.fullName,
            gender: existingUser.gender,
            birthYear: existingUser.birthYear,
          },
          lastChat: lastChat ? {
            id: lastChat._id,
            topic: lastChat.topic,
            router_used: lastChat.router_used,
            start_time: lastChat.start_time,
          } : null,
        });
      }
    }

    // Create new patient if data provided
    if (email && fullName) {
      // Check if email already exists
      const existingEmail = await User.findOne({ email: email.toLowerCase() });
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      const newUser = await User.create({
        email: email.toLowerCase(),
        fullName,
        role: "patient",
        gender: gender || null,
        birthYear: birthYear || null,
        ipAddress: ipAddress || null,
      });

      return res.json({
        success: true,
        isReturning: false,
        user: {
          id: newUser._id,
          email: newUser.email,
          fullName: newUser.fullName,
          gender: newUser.gender,
          birthYear: newUser.birthYear,
        },
      });
    }

    // No user found and no data to create
    return res.status(400).json({
      success: false,
      message: "No user found and insufficient data to create new user",
    });
  } catch (error) {
    console.error("Error in identifyUser:", error);
    return res.status(500).json({
      success: false,
      message: "Error identifying user",
      error: error.message,
    });
  }
};

/**
 * Get user's chat history
 * GET /api/chat/user/:userId/history
 */
exports.getUserHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 10 } = req.query;

    const chats = await Chat.find({ user_id: userId })
      .sort({ start_time: -1 })
      .limit(parseInt(limit));

    return res.json({
      success: true,
      chats,
    });
  } catch (error) {
    console.error("Error in getUserHistory:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching user history",
      error: error.message,
    });
  }
};

/**
 * Start a new conversation
 * POST /api/chat/start
 * Body: { userId, topic, ipAddress? }
 */
exports.startConversation = async (req, res) => {
  try {
    const { userId, topic, ipAddress } = req.body;

    if (!userId || !topic) {
      return res.status(400).json({
        success: false,
        message: "userId and topic are required",
      });
    }

    // Fetch ConversationFlow based on the user's main need (topic)
    // The flow's name should equal or include the user's main need
    const ConversationFlow = require("../../commonServer/models/flowModel");
    
    const conversationFlow = await ConversationFlow.findOne({
      $or: [
        { name: topic }, // Exact match
        { name: { $regex: topic, $options: 'i' } }, // Case-insensitive partial match
        { topic: topic }, // Match by topic field
        { topic: { $regex: topic, $options: 'i' } } // Case-insensitive topic match
      ]
    }).populate('routingTable');

    // Also check legacy Router model for backward compatibility
    const router = await Router.findOne({ 
      topic, 
      is_active: true 
    }).sort({ priority: -1 });

    const newChat = await Chat.create({
      user_id: userId,
      topic,
      router_used: router ? router.name : (conversationFlow ? conversationFlow.name : null),
      ip_address: ipAddress || null,
      chat_content: [],
      status: "active",
    });

    // If ConversationFlow is found, return the full flow structure
    if (conversationFlow) {
      return res.json({
        success: true,
        chat: {
          id: newChat._id,
          topic: newChat.topic,
          router_used: newChat.router_used,
          start_time: newChat.start_time,
        },
        flow: {
          id: conversationFlow.id,
          name: conversationFlow.name,
          description: conversationFlow.description,
          topic: conversationFlow.topic,
          subTopic: conversationFlow.subTopic,
          audience: conversationFlow.audience,
          actions: conversationFlow.actions, // Full actions array with nested branches
          routingTable: conversationFlow.routingTable,
          currentStep: conversationFlow.actions.length > 0 ? conversationFlow.actions[0].id : null,
        },
        hasFlow: true,
      });
    }

    // Fallback to legacy Router if ConversationFlow not found
    if (router) {
      return res.json({
        success: true,
        chat: {
          id: newChat._id,
          topic: newChat.topic,
          router_used: newChat.router_used,
          start_time: newChat.start_time,
        },
        router: {
          name: router.name,
          flow_config: router.flow_config,
          flow_id: router.flow_id,
        },
        hasFlow: false,
        message: "Using legacy router - consider creating a ConversationFlow for this topic",
      });
    }

    // No flow found - return chat without flow (user will be asked about therapist connection)
    return res.json({
      success: true,
      chat: {
        id: newChat._id,
        topic: newChat.topic,
        router_used: newChat.router_used,
        start_time: newChat.start_time,
      },
      hasFlow: false,
      message: "No conversation flow found for this topic. User will be prompted for therapist connection.",
    });
  } catch (error) {
    console.error("Error in startConversation:", error);
    return res.status(500).json({
      success: false,
      message: "Error starting conversation",
      error: error.message,
    });
  }
};

/**
 * Handle incoming message in conversation
 * POST /api/chat/message
 * Body: { chatId, message, actionType, wordCount? }
 */
exports.handleMessage = async (req, res) => {
  try {
    const { chatId, message, actionType, wordCount } = req.body;

    if (!chatId || !message) {
      return res.status(400).json({
        success: false,
        message: "chatId and message are required",
      });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    // Add message to chat content
    const messageEntry = {
      timestamp: new Date(),
      type: actionType || "user_message",
      content: message,
    };

    chat.chat_content.push(messageEntry);
    
    // Update word count if provided
    if (wordCount) {
      chat.total_words += wordCount;
    }

    await chat.save();

    // Check if conversation should end (500 words limit)
    const shouldEnd = chat.total_words >= 500;

    return res.json({
      success: true,
      message: "Message saved",
      shouldEnd,
      total_words: chat.total_words,
    });
  } catch (error) {
    console.error("Error in handleMessage:", error);
    return res.status(500).json({
      success: false,
      message: "Error handling message",
      error: error.message,
    });
  }
};

/**
 * End conversation
 * POST /api/chat/end
 * Body: { chatId }
 */
exports.endConversation = async (req, res) => {
  try {
    const { chatId } = req.body;

    if (!chatId) {
      return res.status(400).json({
        success: false,
        message: "chatId is required",
      });
    }

    const chat = await Chat.findById(chatId).populate("user_id");
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    chat.status = "ended";
    chat.end_time = new Date();
    await chat.save();

    // Send feedback email
    if (chat.user_id && chat.user_id.email) {
      try {
        await emailService.sendFeedbackEmail(chat.user_id);
      } catch (emailError) {
        console.error("Error sending feedback email:", emailError);
        // Don't fail the request if email fails
      }
    }

    return res.json({
      success: true,
      message: "Conversation ended successfully",
    });
  } catch (error) {
    console.error("Error in endConversation:", error);
    return res.status(500).json({
      success: false,
      message: "Error ending conversation",
      error: error.message,
    });
  }
};

/**
 * Get available topics/routers
 * GET /api/chat/topics
 */
exports.getTopics = async (req, res) => {
  try {
    // Fetch needs from the Need model
    const NeedService = require("../../commonServer/services/NeedService");
    const needs = await NeedService.getAllNeeds();

    // Map needs to topics format
    const topics = needs.map(need => ({
      id: need.code,
      label: need.nameHeb,
      labelEng: need.nameEng,
      code: need.code,
    }));

    return res.json({
      success: true,
      topics,
    });
  } catch (error) {
    console.error("Error in getTopics:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching topics",
      error: error.message,
    });
  }
};

/**
 * Select topic for conversation
 * POST /api/chat/select-topic
 * Body: { userId, topic }
 */
exports.selectTopic = async (req, res) => {
  try {
    const { userId, topic } = req.body;

    if (!userId || !topic) {
      return res.status(400).json({
        success: false,
        message: "userId and topic are required",
      });
    }

    // Find matching router
    const router = await Router.findOne({ 
      topic, 
      is_active: true 
    }).populate("flow_id");

    if (!router) {
      return res.status(404).json({
        success: false,
        message: "No router found for this topic",
      });
    }

    return res.json({
      success: true,
      router: {
        id: router._id,
        name: router.name,
        topic: router.topic,
        description: router.description,
        flow_config: router.flow_config,
        flow_id: router.flow_id,
      },
    });
  } catch (error) {
    console.error("Error in selectTopic:", error);
    return res.status(500).json({
      success: false,
      message: "Error selecting topic",
      error: error.message,
    });
  }
};

/**
 * Request therapist matching
 * POST /api/chat/request-therapist
 * Body: { chatId, userId }
 */
exports.requestTherapist = async (req, res) => {
  try {
    const { chatId, userId } = req.body;

    if (!chatId || !userId) {
      return res.status(400).json({
        success: false,
        message: "chatId and userId are required",
      });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    // Mark that therapist was requested
    chat.therapist_requested = true;

    // Find matching router to determine specialization
    const router = await Router.findOne({ name: chat.router_used });
    
    // Match therapist
    const matchedTherapist = await therapistService.matchTherapist(
      router ? router.specialization_mapping : chat.topic
    );

    if (matchedTherapist) {
      chat.matched_therapist_id = matchedTherapist._id;
      await chat.save();

      // Send to notification center
      // TODO: Implement notification center integration

      return res.json({
        success: true,
        message: "Therapist matched successfully",
        therapist: {
          id: matchedTherapist._id,
          name: matchedTherapist.fullName,
          specialization: matchedTherapist.majorSpecialization,
        },
      });
    } else {
      await chat.save();
      return res.json({
        success: true,
        message: "No therapist available at the moment",
        therapist: null,
      });
    }
  } catch (error) {
    console.error("Error in requestTherapist:", error);
    return res.status(500).json({
      success: false,
      message: "Error requesting therapist",
      error: error.message,
    });
  }
};

/**
 * Get AI response for open-ended question
 * POST /api/chat/ai-response
 * Body: { message, context? }
 */
exports.getAIResponse = async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "message is required",
      });
    }

    // TODO: Integrate with actual AI service
    const aiResponse = await aiService.generateResponse(message, context);

    return res.json({
      success: true,
      response: aiResponse,
    });
  } catch (error) {
    console.error("Error in getAIResponse:", error);
    return res.status(500).json({
      success: false,
      message: "Error getting AI response",
      error: error.message,
    });
  }
};

/**
 * Get next action in conversation flow
 * POST /api/chat/next-action
 * Body: { chatId, currentActionId, userResponse? }
 */
exports.getNextAction = async (req, res) => {
  try {
    const { chatId, currentActionId, userResponse } = req.body;

    if (!chatId) {
      return res.status(400).json({
        success: false,
        message: "chatId is required",
      });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    // Fetch the conversation flow
    const ConversationFlow = require("../../commonServer/models/flowModel");
    const flow = await ConversationFlow.findOne({
      $or: [
        { name: chat.topic },
        { name: { $regex: chat.topic, $options: 'i' } },
        { topic: chat.topic },
        { topic: { $regex: chat.topic, $options: 'i' } }
      ]
    });

    if (!flow) {
      return res.status(404).json({
        success: false,
        message: "No conversation flow found for this chat topic",
      });
    }

    // Find current action
    const currentAction = flow.actions.find(a => a.id === currentActionId);
    
    if (!currentAction) {
      return res.status(404).json({
        success: false,
        message: "Current action not found in flow",
      });
    }

    // Determine next action based on current action type and user response
    let nextAction = null;

    if (currentAction.type === 'choice' && userResponse && currentAction.branches) {
      // For choice actions, navigate into branches based on user's selection
      const selectedBranch = currentAction.branches.get(userResponse);
      
      if (selectedBranch && selectedBranch.length > 0) {
        // Return first action in the selected branch
        nextAction = selectedBranch[0];
        
        return res.json({
          success: true,
          nextAction: {
            ...nextAction.toObject(),
            isBranchAction: true,
            branchActions: selectedBranch.map(a => a.toObject()),
          },
        });
      }
    }

    // For non-choice actions or if no branch selected, get next action in main flow
    const currentIndex = flow.actions.findIndex(a => a.id === currentActionId);
    
    if (currentIndex >= 0 && currentIndex < flow.actions.length - 1) {
      nextAction = flow.actions[currentIndex + 1];
      
      return res.json({
        success: true,
        nextAction: nextAction.toObject(),
        isBranchAction: false,
      });
    }

    // Check for endConversation action
    if (currentAction.type === 'endConversation') {
      return res.json({
        success: true,
        nextAction: null,
        conversationEnded: true,
        message: "Conversation has ended",
      });
    }

    // No more actions in flow
    return res.json({
      success: true,
      nextAction: null,
      message: "No more actions in flow. Conversation may continue or end.",
    });
  } catch (error) {
    console.error("Error in getNextAction:", error);
    return res.status(500).json({
      success: false,
      message: "Error getting next action",
      error: error.message,
    });
  }
};

/**
 * Get full conversation flow by topic
 * GET /api/chat/flow/:topic
 */
exports.getFlowByTopic = async (req, res) => {
  try {
    const { topic } = req.params;

    if (!topic) {
      return res.status(400).json({
        success: false,
        message: "Topic is required",
      });
    }

    const ConversationFlow = require("../../commonServer/models/flowModel");
    
    const flow = await ConversationFlow.findOne({
      $or: [
        { name: topic },
        { name: { $regex: topic, $options: 'i' } },
        { topic: topic },
        { topic: { $regex: topic, $options: 'i' } }
      ]
    }).populate('routingTable');

    if (!flow) {
      return res.status(404).json({
        success: false,
        message: "No conversation flow found for this topic",
      });
    }

    return res.json({
      success: true,
      flow: {
        id: flow.id,
        name: flow.name,
        description: flow.description,
        topic: flow.topic,
        subTopic: flow.subTopic,
        audience: flow.audience,
        actions: flow.actions,
        routingTable: flow.routingTable,
        metadata: flow.metadata,
        actionCount: flow.actionCount,
      },
    });
  } catch (error) {
    console.error("Error in getFlowByTopic:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching conversation flow",
      error: error.message,
    });
  }
};
