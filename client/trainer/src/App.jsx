import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import FlowBuilder from './pages/FlowBuilder';
import Tests from './pages/Test';
import '@commonClient/styles/main.scss';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TherapyDashboard from './pages/TherapyDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Profile from './pages/Profile';
import UpdateProfile from './pages/UpdateProfile';
import GuidanceTable from './pages/GuidanceTable/Index';
import FacilitatorControlCenter from './pages/FacilitatorControlCenter';
import GroupRouterConfiguration from './pages/GroupRouterConfiguration';
import LLMTherapysteDashboard from './pages/LLMTherapysteDashboard';

const App = () => {
  return (
    <Router basename="/trainer">
      <Routes>
        {/* Login page - not protected */}
        <Route path="/login" element={<Login />} />
        {/*לאפשר בדיקות ותיקונים ללא כניסה*/}
        <Route path="/home" element={<Home />} />


        {/* כל שאר הדפים - מוגנים */}
        {/* <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }/>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          {/* <Route path="home" element={<Home />} /> */}
          {/* <Route path="flow-builder" element={<FlowBuilder />} />
          <Route path="tests/*" element={<Tests />} />
          <Route path="profile" element={<Profile />} />
          <Route path="update-profile" element={<UpdateProfile />} />
        </Route> */} 


        {/* עמודים מוגנים */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="flow-builder" element={<FlowBuilder />} />
          <Route path="guidance-table" element={<GuidanceTable />} />
          <Route path="facilitator-control-center" element={<FacilitatorControlCenter />} />
          <Route path="tests/*" element={<Tests />} />
          <Route path="profile" element={<Profile />} />
          <Route path="update-profile" element={<UpdateProfile />} />
          <Route path="therapy-dashboard" element={<TherapyDashboard />} />
          <Route path="group-router-configuration" element={<GroupRouterConfiguration />} />
          <Route path="llm-therapist-dashboard" element={<LLMTherapysteDashboard />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;