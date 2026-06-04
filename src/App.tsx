import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { StudentProfile } from './pages/StudentProfile';
import { CreateJob } from './pages/CreateJob';
import { JobsList } from './pages/JobsList';
import { Applications } from './pages/Applications';
import { JobApplications } from './pages/JobApplications';
import { Notifications } from './pages/Notifications';
import { TpoDashboard } from './pages/TpoDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="tpo-dashboard" element={<TpoDashboard />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="jobs" element={<JobsList />} />
            <Route path="post-job" element={<CreateJob />} />
            <Route path="applications" element={<Applications />} />
            <Route path="job-applications/:jobId" element={<JobApplications />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
