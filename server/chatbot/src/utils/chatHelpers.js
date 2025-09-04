// src/utils/chatHelpers.js - פונקציות עזר לחישובים
export const countWords = (messages) => {
    if (!messages || !Array.isArray(messages)) return 0;
    
    return messages.reduce((total, msg) => {
      const words = msg.text.trim().split(/\s+/).length;
      return total + words;
    }, 0);
  };
  
  export const countUserWords = (messages) => {
    if (!messages || !Array.isArray(messages)) return 0;
    
    return messages
      .filter(msg => msg.sender === 'user')
      .reduce((total, msg) => {
        const words = msg.text.trim().split(/\s+/).length;
        return total + words;
      }, 0);
  };
  
  export const countBotWords = (messages) => {
    if (!messages || !Array.isArray(messages)) return 0;
    
    return messages
      .filter(msg => msg.sender === 'bot')
      .reduce((total, msg) => {
        const words = msg.text.trim().split(/\s+/).length;
        return total + words;
      }, 0);
  };
  
  export const isWordLimitReached = (messages, limit = 500) => {
    return countWords(messages) >= limit;
  };
  
  export const getLastMessage = (messages) => {
    return messages && messages.length > 0 
      ? messages[messages.length - 1] 
      : null;
  };
  
  export const getWordStats = (messages) => {
    const total = countWords(messages);
    const userWords = countUserWords(messages);
    const botWords = countBotWords(messages);
    
    return {
      total,
      userWords,
      botWords,
      isLimitReached: total >= 500
    };
  };