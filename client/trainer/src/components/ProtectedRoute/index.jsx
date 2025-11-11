// import { useEffect, useState } from 'react';
// import { Navigate } from 'react-router-dom';
// import useAuthStore from '../../stores/authStore';

// const ProtectedRoute = ({ children }) => {
//   const { isAuthenticated, checkAuth } = useAuthStore();
//   const [isLoading, setIsLoading] = useState(true);
//   const [isChecked, setIsChecked] = useState(false);

//   useEffect(() => {
//     const initAuth = async () => {
//       if (!isChecked) {
//         await checkAuth();
//         setIsChecked(true);
//       }
//       setIsLoading(false);
//     };

//     initAuth();
//   }, [checkAuth, isChecked]);

//   // Loading... while checking authentication
//   if (isLoading) {
//     return (
//       <div style={{ 
//         display: 'flex', 
//         justifyContent: 'center', 
//         alignItems: 'center', 
//         height: '100vh',
//         fontSize: '18px'
//       }}>
//         Loading...
//       </div>
//     );
//   }

//   // If not authenticated, redirect to login
//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }

//   // If authenticated, show content
//   return children;
// };

// export default ProtectedRoute; 

import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, checkAuth, isInitialized } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      // אם טרם נבדק — נבדוק עכשיו
      if (!isInitialized) {
        await checkAuth();
      }
      setIsChecking(false);
    };

    verifyAuth();
  }, [checkAuth, isInitialized]);

  // בזמן בדיקה — נטען מסך ביניים
  if (isChecking) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        fontSize: '18px' 
      }}>
        Checking authentication...
      </div>
    );
  }

  // אם המשתמש לא מחובר — ננווט ל־login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // אחרת — נטען את התוכן המוגן
  return children;
};

export default ProtectedRoute;
