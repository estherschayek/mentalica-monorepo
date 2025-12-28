import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import DataOverview from '../pages/DataOverview';
import Therapists from '../pages/data-tables/Therapists';
import Organizations from '../pages/data-tables/Organizations';
import ActionTypes from '../pages/data-tables/ActionTypes';
import Languages from '../pages/data-tables/Languages';
import Genders from '../pages/data-tables/Genders';
import Ages from '../pages/data-tables/Ages';
import CancelReasons from '../pages/data-tables/CancelReasons';
import OrgUsers from '../pages/data-tables/OrgUsers';
import Statistics from '../pages/stats/Statistics';
import ConsultingMethods from '../pages/data-tables/ConsultingMethods';
import Emotions from '../pages/data-tables/Emotions';
import Traits from '../pages/data-tables/Traits';
import Needs from '../pages/data-tables/Needs';
import Topics from '../pages/data-tables/Topics';
import ChatBotInitializes from '../pages/texts/ChatBotInitializes';
import FixTextOverview from '../pages/FixTextOverview';
import Specializations from '../pages/data-tables/Specializations';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = sessionStorage.getItem('access_token');
  return token ? children : <Navigate to="/" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/" element={<Login />} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      
      {/* Data Overview Route - NEW */}
      <Route path="/data-overview" element={
        <ProtectedRoute>
          <DataOverview />
        </ProtectedRoute>
      } />

      {/* Text Overview Route */}
        <Route path="/text-overview" element={
          <ProtectedRoute>
            <FixTextOverview />
          </ProtectedRoute>
        } />
    
      
      {/* Data Tables Routes */}
      <Route path="/therapists" element={
        <ProtectedRoute>
          <Therapists />
        </ProtectedRoute>
      } />
      
      <Route path="/organizations" element={
        <ProtectedRoute>
          <Organizations />
        </ProtectedRoute>
      } />
      
      <Route path="/action-types" element={
        <ProtectedRoute>
          <ActionTypes />
        </ProtectedRoute>
      } />
      
      <Route path="/languages" element={
        <ProtectedRoute>
          <Languages />
        </ProtectedRoute>
      } />
      
      <Route path="/genders" element={
        <ProtectedRoute>
          <Genders />
        </ProtectedRoute>
      } />
      
      <Route path="/ages" element={
        <ProtectedRoute>
          <Ages />
        </ProtectedRoute>
      } />
      
      <Route path="/specializations" element={
        <ProtectedRoute>
          <Specializations />
        </ProtectedRoute>
      } />

      <Route path="/cancel-reasons" element={
        <ProtectedRoute>
          <CancelReasons />
        </ProtectedRoute>
      } />
      
      <Route path="/org-users" element={
        <ProtectedRoute>
          <OrgUsers />
        </ProtectedRoute>
      } />

      <Route path="/consultingMethods" element={
        <ProtectedRoute>
          <ConsultingMethods />
        </ProtectedRoute>
      } />
      <Route path="/emotions" element={
        <ProtectedRoute>
          <Emotions />
        </ProtectedRoute>
      } />
      <Route path="/traits" element={
        <ProtectedRoute>
          <Traits />
        </ProtectedRoute>
      } />
      <Route path="/needs" element={
        <ProtectedRoute>
          <Needs />
        </ProtectedRoute>
      } />
      <Route path="/topics" element={
        <ProtectedRoute>
          <Topics />
        </ProtectedRoute>
      } />
      <Route path="/chatBotInitializes" element={
        <ProtectedRoute>
          <ChatBotInitializes />
        </ProtectedRoute>
      } />
   
      
      {/* Statistics Route */}
      <Route path="/statistics" element={
        <ProtectedRoute>
          <Statistics />
        </ProtectedRoute>
      } />
      
      {/* Redirect any other path to dashboard if authenticated, login if not */}
      <Route path="*" element={
        sessionStorage.getItem('access_token') ? 
        <Navigate to="/dashboard" replace /> : 
        <Navigate to="/" replace />
      } />
    </Routes>
  );
};

export default AppRoutes;