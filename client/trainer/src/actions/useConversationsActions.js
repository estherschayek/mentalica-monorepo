// 🪝 Hook לניהול Actions של Conversations

import { useState, useTransition } from 'react';
import { flowService } from '../../commonClient/api/flowApi';

export const useConversationsActions = () => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Action לטעינת שיחות המשתמש
  const loadUserFlowsAction = async () => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          setSuccess(null);
          
          console.log('🔍 טוען שיחות המשתמש...');
          console.log('🔍 Making API call to /flows/user/me');
          const result = await flowService.getUserFlows();
          
          console.log('✅ שיחות המשתמש נטענו בהצלחה:', result);
          console.log('🔍 Number of flows received:', result?.data?.length || result?.length || 0);
          setSuccess('השיחות נטענו בהצלחה');
          resolve(result);
          
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בטעינת השיחות';
          setError(errorMessage);
          console.error('❌ טעינת השיחות נכשלה:', err);
          console.error('❌ Full error object:', err);
          reject(err);
        }
      });
    });
  };

  // Action לחיפוש שיחות עם פילטרים
  const searchFlowsAction = async (searchParams) => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          setSuccess(null);
          
          console.log('🔍 מחפש שיחות עם פרמטרים:', searchParams);
          const result = await flowService.searchFlows(searchParams);
          
          console.log('✅ חיפוש השיחות הושלם:', result);
          setSuccess(`נמצאו ${result.data?.length || 0} שיחות`);
          resolve(result.data || []);
          
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בחיפוש השיחות';
          setError(errorMessage);
          console.error('❌ חיפוש השיחות נכשל:', err);
          reject(err);
        }
      });
    });
  };

  // Action לטעינת שיחה ספציפית
  const loadFlowAction = async (flowId) => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          setSuccess(null);
          
          console.log('🔍 טוען שיחה:', flowId);
          const result = await flowService.getFlow(flowId);
          
          console.log('✅ השיחה נטענה בהצלחה:', result);
          resolve(result.data || result);
          
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בטעינת השיחה';
          setError(errorMessage);
          console.error('❌ טעינת השיחה נכשלה:', err);
          reject(err);
        }
      });
    });
  };

  // Action לבדיקת חיבור לשירות השיחות
  const healthCheckAction = async () => {
    return new Promise((resolve, reject) => {
      startTransition(async () => {
        try {
          setError(null);
          const result = await flowService.healthCheck();
          console.log('✅ Flows service health check:', result);
          resolve(result);
        } catch (err) {
          const errorMessage = err.message || 'שגיאה בחיבור לשירות השיחות';
          setError(errorMessage);
          console.error('❌ Flows health check failed:', err);
          reject(err);
        }
      });
    });
  };

  // פונקציה לאיפוס הודעות
  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return {
    // Actions
    loadUserFlowsAction,
    searchFlowsAction,
    loadFlowAction,
    healthCheckAction,
    
    // States
    isPending,
    error,
    success,
    
    // Utils
    clearMessages
  };
};
