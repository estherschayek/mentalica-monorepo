export const countWords = (messages) => {
    return messages.reduce((total, msg) => {
      const words = msg.text.trim().split(/\s+/).length;
      return total + words;
    }, 0);
  };
  