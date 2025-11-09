/**
 * Conversation Service
 * Handles conversation flow logic and state management
 */

/**
 * Calculate total word count from chat content
 * @param {Array} chatContent - Array of message objects
 * @returns {Number} Total word count
 */
exports.calculateWordCount = (chatContent) => {
  if (!Array.isArray(chatContent)) {
    return 0;
  }

  return chatContent.reduce((total, message) => {
    if (message.content && typeof message.content === "string") {
      // Count words (split by whitespace)
      const words = message.content.trim().split(/\s+/).filter(word => word.length > 0);
      return total + words.length;
    }
    return total;
  }, 0);
};

/**
 * Check if conversation should end based on word count
 * @param {Number} wordCount - Current total word count
 * @param {Number} limit - Word limit (default 500)
 * @returns {Boolean} Whether conversation should end
 */
exports.shouldEndConversation = (wordCount, limit = 500) => {
  return wordCount >= limit;
};

/**
 * Format conversation for saving
 * @param {Array} messages - Array of message objects
 * @returns {Array} Formatted conversation
 */
exports.formatConversation = (messages) => {
  if (!Array.isArray(messages)) {
    return [];
  }

  return messages.map(msg => ({
    timestamp: msg.timestamp || new Date(),
    type: msg.type || "message",
    content: msg.content,
    sender: msg.sender || "user",
    metadata: msg.metadata || {},
  }));
};

/**
 * Extract conversation context for AI
 * @param {Array} chatContent - Chat history
 * @param {Number} lastN - Number of recent messages to include
 * @returns {String} Formatted context
 */
exports.extractConversationContext = (chatContent, lastN = 5) => {
  if (!Array.isArray(chatContent) || chatContent.length === 0) {
    return "";
  }

  const recentMessages = chatContent.slice(-lastN);
  
  return recentMessages
    .map(msg => {
      const sender = msg.sender === "bot" ? "מטפל" : "משתמש";
      return `${sender}: ${msg.content}`;
    })
    .join("\n");
};

/**
 * Determine next action based on conversation state
 * @param {Object} chat - Chat document
 * @param {Object} router - Router configuration
 * @returns {Object} Next action to take
 */
exports.determineNextAction = (chat, router) => {
  // If word limit reached, end conversation
  if (chat.total_words >= 500) {
    return {
      type: "end_conversation",
      reason: "word_limit_reached",
    };
  }

  // If no router found, ask for therapist
  if (!router) {
    return {
      type: "ask_therapist",
      reason: "no_router_match",
    };
  }

  // Continue with router flow
  return {
    type: "continue_flow",
    router: router.name,
  };
};

module.exports = exports;
