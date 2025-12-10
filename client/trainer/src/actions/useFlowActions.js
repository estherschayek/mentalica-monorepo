// 🪝 Hook לניהול Actions של Flow

import { useState, useTransition } from 'react';
import { flowService } from '@commonClient/api/flowApi';
import { useMerge } from './useMerge';

export const useFlowActions = () => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [flow, setFlow] = useState(null);

  // 🔁 המרה רקורסיבית של branches ממבנה Object → Map
  function convertBranchesObjectToMap(actions = []) {
    return actions.map(action => {
      const newAction = { ...action };
  
      // תמיד ניצור Map
      let branchesMap = new Map();
  
      if (newAction.branches && typeof newAction.branches === 'object') {
        // אם branches הוא object – ממירים כל ענף לרשימת פעולות
        if (!(newAction.branches instanceof Map)) {
          Object.entries(newAction.branches).forEach(([optionId, branchActions]) => {
            branchesMap.set(optionId, convertBranchesObjectToMap(branchActions));
          });
        } else {
          // אם הוא כבר Map – ממשיכים לרדת לכל ילד
          newAction.branches.forEach((branchActions, optionId) => {
            branchesMap.set(optionId, convertBranchesObjectToMap(branchActions));
          });
        }
      }
  
      // להצמיד branches תמיד כ–Map
      newAction.branches = branchesMap;
  
      // רקורסיה על nextActions אם קיים
      if (newAction.content?.nextActions) {
        newAction.content.nextActions =
          convertBranchesObjectToMap(newAction.content.nextActions);
      }
  
      return newAction;
    });
  }
  
  

  // 🔁 המרה רקורסיבית של branches ממבנה Map → Object (לפי הסכמה)
  function convertBranchesMapToObject(actions = []) {
    return actions.map(action => {
      const newAction = { ...action };

      if (newAction.branches instanceof Map) {
        const branchesObj = {};
        newAction.branches.forEach((branchActions, key) => {
          branchesObj[key] = convertBranchesMapToObject(branchActions);
        });
        newAction.branches = branchesObj;
      }

      if (newAction.content?.nextActions instanceof Map) {
        const nextObj = {};
        newAction.content.nextActions.forEach((branchArray, key) => {
          nextObj[key] = convertBranchesMapToObject(branchArray);
        });
        newAction.content.nextActions = nextObj;
      }

      return newAction;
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
          setFlow(convertBranchesObjectToMap(result.data.actions));
          resolve(result);
  
        } catch (err) {
          setError(err.message || "שגיאה בשמירת Flow");
          console.error("❌ Flow Action failed:", err);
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
          debugger;
          console.log("📥 Client: טוען Flow מהשרת...");
          const result = await flowService.getFlow(flowId);
        console.log("📥 Client: Flow נטען מהשרת:", result);
          const mappedFlow = {
            ...result.data,
            actions: convertBranchesObjectToMap(result.data.actions),
          };
           
          console.log("✅ Client: Flow נטען בהצלחה:", mappedFlow);
          setFlow(mappedFlow);
          resolve(mappedFlow);
         
          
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
          console.log("🩺 Client: מבצע Health Check...");
          const result = await flowService.healthCheck();
          console.log('✅ Client: Server healthy:', result);
          resolve(result);
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בחיבור לשרת';
          setError(errorMessage);
          console.error('❌ Client: healthCheckAction failed:', err);
          reject(err);
        }
      });
    });
  };

  // Action for initial flow creation with form data - DEPRECATED
  // This function is now replaced by handleFlowCreated in FlowBuilder
  // which properly includes user authentication and UUID generation
  // const createInitialFlowAction = async (formData) => {
  //   console.warn('⚠️ createInitialFlowAction is deprecated. Use handleFlowCreated in FlowBuilder instead.');
  //   const initialFlow = {
  //     name: formData.conversationName,
  //     description: 'No description yet',
  //     topic: formData.mainTopic,
  //     subTopic: formData.subTopic,
  //     audience: `${formData.gender}, ${formData.ageRange}`,
  //     metadata: {
  //       specialty: formData.mainTopic,
  //       subSpecialty: formData.subTopic,
  //       audience: {
  //         gender: formData.gender,
  //         ageRange: formData.ageRange
  //       },
  //       createdAt: new Date().toISOString(),
  //       createdBy: "DEPRECATED: Use handleFlowCreated instead"
  //     },
  //     actions: []
  //   };
    
  //   try {
  //     const result = await saveFlowAction(initialFlow);
  //     console.log('✅ Initial flow created with ID:', result?.data?.id);
  //     return result?.data;
  //   } catch (err) {
  //     console.error('❌ Initial flow creation failed:', err);
  //     return null;
  //   }
  // };

  // // Action for auto-save after each step
  // const autoSaveFlowAction = async (flowData) => {
  //   if (!flowData.id) return;
    
  //   try {
  //     const result = await saveFlowAction(flowData);
  //     console.log('✅ Flow auto-saved');
  //     return result;
  //   } catch (err) {
  //     console.error('❌ Auto-save failed:', err);
  //   }
  // };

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
    
    // States
    isPending,
    error,
    success,
    flow,
    
    // Utils
    clearMessages
  };
}; 