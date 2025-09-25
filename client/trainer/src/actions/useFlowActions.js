// 🪝 Hook לניהול Actions של Flow

import { useState, useTransition } from 'react';
import { flowService } from '@commonClient/api/flowApi';

export const useFlowActions = () => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Action לשמירת Flow
  const saveFlowAction = async (flowData) => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          setSuccess(null);
          
          // Validation before saving if actions exist
          if (flowData.actions && flowData.actions.length > 0) {
            console.log('🔍 מוודא מבנה Flow לפני שמירה...');
            await flowService.validateFlow(flowData);
            console.log('✅ מבנה Flow תקין');
          }
          
          // בדיקה אם זהו Flow חדש או עדכון (נחשב חדש אם אין _id שהוחזר מהשרת)
          const isNewFlow = !(flowData && (flowData._id || flowData.id));
          
          let result;
          if (isNewFlow) {
            // Flow חדש - יצירה
            result = await flowService.saveFlow(flowData);
          } else {
            // Flow קיים - עדכון
            const flowIdForUpdate = flowData.id || flowData._id;
            result = await flowService.updateFlow(flowIdForUpdate, flowData);
          }
          
          setSuccess(result.message || 'Flow נשמר בהצלחה');
          console.log('✅ Flow Action completed:', result);
          resolve(result);
          
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בשמירת Flow';
          setError(errorMessage);
          console.error('❌ Flow Action failed:', err);
          reject(err);
        }
      });
    });
  };

  // Action לטעינת Flow
  const loadFlowAction = async (flowId) => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          setSuccess(null);
          
          const result = await flowService.getFlow(flowId);
          
          // Validation of loaded data
          if (result?.data?.actions && result.data.actions.length > 0) {
            console.log('🔍 מוודא מבנה Flow שנטען...');
            try {
              await flowService.validateFlow(result.data);
              console.log('✅ מבנה Flow הנטען תקין');
            } catch (validationError) {
              console.warn('⚠️ Flow נטען אבל יש בעיות במבנה:', validationError.message);
              setError(`Flow נטען אבל יש בעיות במבנה: ${validationError.message}`);
            }
          }
          
          console.log('✅ Flow loaded:', result);
          resolve(result);
          
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בטעינת Flow';
          setError(errorMessage);
          console.error('❌ Load Flow failed:', err);
          reject(err);
        }
      });
    });
  };

  // Action לבדיקת חיבור
  const healthCheckAction = async () => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          const result = await flowService.healthCheck();
          console.log('✅ Server health check:', result);
          resolve(result);
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בחיבור לשרת';
          setError(errorMessage);
          console.error('❌ Health check failed:', err);
          reject(err);
        }
      });
    });
  };

  // Action for initial flow creation with form data - DEPRECATED
  // This function is now replaced by handleFlowCreated in FlowBuilder
  // which properly includes user authentication and UUID generation
  const createInitialFlowAction = async (formData) => {
    console.warn('⚠️ createInitialFlowAction is deprecated. Use handleFlowCreated in FlowBuilder instead.');
    const initialFlow = {
      name: formData.conversationName,
      description: 'No description yet',
      topic: formData.mainTopic,
      subTopic: formData.subTopic,
      audience: `${formData.gender}, ${formData.ageRange}`,
      metadata: {
        specialty: formData.mainTopic,
        subSpecialty: formData.subTopic,
        audience: {
          gender: formData.gender,
          ageRange: formData.ageRange
        },
        createdAt: new Date().toISOString(),
        createdBy: "DEPRECATED: Use handleFlowCreated instead"
      },
      actions: []
    };
    
    try {
      const result = await saveFlowAction(initialFlow);
      console.log('✅ Initial flow created with ID:', result?.data?.id);
      return result?.data;
    } catch (err) {
      console.error('❌ Initial flow creation failed:', err);
      return null;
    }
  };

  // Action for auto-save after each step
  const autoSaveFlowAction = async (flowData) => {
    if (!flowData.id) return;
    
    try {
      const result = await saveFlowAction(flowData);
      console.log('✅ Flow auto-saved');
      return result;
    } catch (err) {
      console.error('❌ Auto-save failed:', err);
    }
  };

  // פונקציה לאיפוס הודעות
  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return {
    // Actions
    saveFlowAction,
    loadFlowAction,
    healthCheckAction,
    createInitialFlowAction,
    autoSaveFlowAction,
    
    // States
    isPending,
    error,
    success,
    
    // Utils
    clearMessages
  };
}; 