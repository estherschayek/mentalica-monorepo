// 🪝 Hook לניהול Actions של Flow

import { useState, useTransition } from 'react';
import { flowService } from '@commonClient/api/flowApi';
import { useMerge } from './useMerge';

export const useFlowActions = () => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const mergeActions = useMerge()
  const [flow, setFlow] = useState(null);

  // פונקציה רקורסיבית להמרת אובייקט Branches למפה
  function convertBranchesObjectToMap(actions) {
    return actions.map(action => {
      if (action.branches) {
        const branchesMap = new Map();
        Object.entries(action.branches).forEach(([key, branchArray]) => {
          branchesMap.set(key, convertBranchesObjectToMap(branchArray));
        });
        return { ...action, branches: branchesMap };
      }
      return action;
    });
  }
  function convertBranchesMapToObject(actions) {
    return actions.map(action => {
      if (action.branches instanceof Map) {
        const branchesObj = {};
        action.branches.forEach((branchArray, key) => {
          branchesObj[key] = convertBranchesMapToObject(branchArray);
        });
        return { ...action, branches: branchesObj };
      }
      return action;
    });
  }
  const saveFlowAction = async (flowData) => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          setSuccess(null);
  
          console.log('🔍 מוודא מבנה Flow לפני שמירה...');
          await flowService.validateFlow(flowData);
          console.log('✅ מבנה Flow תקין');
  
          // הפיכת maps לאובייקט לפני שליחה
          const normalizedFlow = {
            ...flowData,
            actions: convertBranchesMapToObject(flowData.actions || [])
          };
  
          const isNewFlow = !(normalizedFlow._id || normalizedFlow.id);
          let result;
  
          if (isNewFlow) {
            console.log("🆕 יצירת Flow חדש...");
            result = await flowService.saveFlow(normalizedFlow);
          } else {
            console.log("♻️ עדכון Flow קיים...");
            const flowId = normalizedFlow.id || normalizedFlow._id;
            result = await flowService.updateFlow(flowId, normalizedFlow);
          }
  
          setSuccess(result.message || "Flow נשמר בהצלחה");
          console.log("✅ Flow Action completed:", result);
          resolve(result);
  
        } catch (err) {
          setError(err.message || "שגיאה בשמירת Flow");
          console.error("❌ Flow Action failed:", err);
          reject(err);
        }
      });
    });
  };
  
  // // Action לשמירת Flow
  // const saveFlowAction = async (flowData, newAction) => {
  //   return new Promise((resolve, reject) => {
  //     startTransition(async () => {
  //       try {
  //         setError(null);
  //         setSuccess(null);

  //         // Validation לפני שמירה
  //         if (flowData.actions && flowData.actions.length > 0) {
  //           console.log('🔍 מוודא מבנה Flow לפני שמירה...');
  //           await flowService.validateFlow(flowData);
  //           console.log('✅ מבנה Flow תקין');
  //         }

  //         // אם יש Action חדש - מיזוג עם הקיים
  //         let mergedActions = flowData.actions || [];
  //         if (newAction) {
  //           console.log("🔄 ממזג Action חדש עם הקיים...");
  //           mergedActions = mergeActions(mergedActions, [newAction]);
  //           // // אם קיים Action עם אותו id, עדכן אותו
  //           // const index = mergedActions.findIndex(a => a.id === newAction.id);
  //           // if (index !== -1) {
  //           //   mergedActions[index] = newAction;
  //           // } else {
  //           //   // אם Action חדש לגמרי, הוסף
  //           //   mergedActions.push(newAction);
  //           // }
  //         }

  //         const updatedFlowData = { ...flowData, actions: mergedActions };
  //         debugger;
  //         console.log("📤 outgoing payload to server:", updatedFlowData);

  //         // בדיקה אם זהו Flow חדש או עדכון
  //         const isNewFlow = !(updatedFlowData && (updatedFlowData._id || updatedFlowData.id));
  //         let result;
  //         if (isNewFlow) {
  //           console.log(`🆕 יצירת Flow חדש...`);
  //           let flowToSave = { ...updatedFlowData, actions: convertBranchesMapToObject(updatedFlowData.actions) };
  //           result= await flowService.saveFlow(flowToSave);

  //         } else {
  //           const flowIdForUpdate = updatedFlowData.id || updatedFlowData._id;
  //           result = await flowService.updateFlow(flowIdForUpdate, flowToSave);
  //         }

  //         setSuccess(result.message || 'Flow נשמר בהצלחה');
  //         console.log('✅ Flow Action completed:', result);
  //         resolve(result);

  //       } catch (err) {
  //         const errorMessage = err.message || 'שגיאה בשמירת Flow';
  //         setError(errorMessage);
  //         console.error('❌ Flow Action failed:', err);
  //         reject(err);
  //       }
  //     });
  //   });
  // };

  // Action לטעינת Flow
  const loadFlowAction = async (flowId) => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          setSuccess(null);
          
          const result = await flowService.getFlow(flowId);
          const actionsAsMap = convertBranchesObjectToMap(result.actions);
          setFlow({ ...result, actions: actionsAsMap });
          
          // Validation of loaded data
          if (result?.actions && result.actions.length > 0) {
            console.log('🔍 מוודא מבנה Flow שנטען...');
            try {
              await flowService.validateFlow(result);
              console.log('✅ מבנה Flow הנטען תקין');
            } catch (validationError) {
              console.warn('⚠️ Flow נטען אבל יש בעיות במבנה:', validationError.message);
              setError(`Flow נטען אבל יש בעיות במבנה: ${validationError.message}`);
            }
          }
          
          console.log('✅ Flow loaded:', result);
          resolve(flow);
          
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