// src/services/flowProcessor.js - עיבוד נתבי שיחה
import mongoose from 'mongoose';

export class FlowProcessor {
  
  // שליפת נתב מה-DB
  static async getFlow(flowId) {
    try {
      const flow = await mongoose.connection.db
        .collection('conversationflows')
        .findOne({ _id: flowId });
      
      return flow;
    } catch (error) {
      console.error('Error fetching flow:', error);
      return null;
    }
  }

  // מעבר לפעולה הבאה בנתב
  static async getNextAction(chat) {
    const flow = await this.getFlow(chat.flowId);
    if (!flow || !flow.actions) return null;

    const nextIndex = (chat.currentActionIndex || 0) + 1;
    const nextAction = flow.actions[nextIndex];

    if (!nextAction) return null;

    return {
      action: nextAction,
      index: nextIndex
    };
  }

  // עיצוב פעולה לתצוגה
  static formatAction(action) {
    if (!action) return null;

    switch (action.type) {
      case 'openQuestion':
        return {
          text: action.content.question,
          type: 'openQuestion',
          inputType: action.content.answerType || 'text'
        };

      case 'choice':
        return {
          text: action.content.question,
          type: 'choice',
          options: action.content.options || []
        };

      case 'message':
        return {
          text: action.content.content,
          type: 'message'
        };

      case 'image':
        return {
          text: action.content.caption || 'תמונה:',
          type: 'image',
          mediaUrl: action.content.imageUrl
        };

      case 'video':
        return {
          text: action.content.caption || 'סרטון:',
          type: 'video',
          mediaUrl: action.content.videoUrl
        };

      case 'file':
        return {
          text: action.content.description || 'קובץ:',
          type: 'file',
          fileUrl: action.content.fileUrl,
          fileName: action.content.fileName
        };

      case 'endConversation':
        return {
          text: action.content.endMessage || this.getDefaultEndMessage(),
          type: 'endConversation'
        };

      default:
        return {
          text: 'ספר לי עוד...',
          type: 'unknown'
        };
    }
  }

  // הודעת סיום ברירת מחדל
  static getDefaultEndMessage() {
    return 'אני מקווה שהצלחתי להקל עליך היום. אתה מוזמן להמשיך ולפנות אלי בכל זמן ובכל שעה ונתמודד ביחד עם המצוקה שאתה מרגיש בימים אלה.';
  }

  // יצירת הודעת בוט מפעולה
  static createBotMessage(action, actionIndex) {
    const formatted = this.formatAction(action);
    if (!formatted) return null;

    return {
      sender: 'bot',
      text: formatted.text,
      actionId: action.id,
      actionType: action.type,
      options: formatted.options,
      mediaUrl: formatted.mediaUrl,
      fileUrl: formatted.fileUrl,
      createdAt: new Date()
    };
  }
}