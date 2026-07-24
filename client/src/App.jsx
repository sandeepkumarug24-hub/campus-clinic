
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import StudentDashboard from './pages/student/Dashboard';
import DoctorDashboard from './pages/doctor/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import BookAppointment from './pages/student/BookAppointment';
import MedicalRecords from './pages/student/MedicalRecords';
import Laboratory from './pages/student/Laboratory';
import StudentAssistance from './pages/student/Assistance';
import StudentMyAppointments from './pages/student/MyAppointments';
import DoctorMyAppointments from './pages/doctor/MyAppointments';
import DoctorPatients from './pages/doctor/Patients';
import DoctorMedicalRecords from './pages/doctor/MedicalRecords';
import AdminUsers from './pages/admin/Users';
import AdminAvailability from './pages/admin/Availability';
import AdminLabReports from './pages/admin/LabReports';
import AdminAssistance from './pages/admin/Assistance';
import AdminAppointments from './pages/admin/Appointments';
import Profile from './pages/shared/Profile';
import Telemedicine from './pages/shared/Telemedicine';
import StudentQueue from './pages/student/Queue';
import DoctorQueue from './pages/doctor/Queue';
import LabDashboard from './pages/lab/Dashboard';
import { useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{padding:50}}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return <>{children}</>;
};

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role}/dashboard`} /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/telemedicine" element={<ProtectedRoute><Telemedicine /></ProtectedRoute>} />

      <Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/book" element={<ProtectedRoute role="student"><BookAppointment /></ProtectedRoute>} />
      <Route path="/student/queue" element={<ProtectedRoute role="student"><StudentQueue /></ProtectedRoute>} />
      <Route path="/student/appointments" element={<ProtectedRoute role="student"><StudentMyAppointments /></ProtectedRoute>} />
      <Route path="/student/records" element={<ProtectedRoute role="student"><MedicalRecords /></ProtectedRoute>} />
      <Route path="/student/laboratory" element={<ProtectedRoute role="student"><Laboratory /></ProtectedRoute>} />
      <Route path="/student/assistance" element={<ProtectedRoute role="student"><StudentAssistance /></ProtectedRoute>} />

      <Route path="/doctor/dashboard" element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/doctor/queue" element={<ProtectedRoute role="doctor"><DoctorQueue /></ProtectedRoute>} />
      <Route path="/doctor/appointments" element={<ProtectedRoute role="doctor"><DoctorMyAppointments /></ProtectedRoute>} />
      <Route path="/doctor/patients" element={<ProtectedRoute role="doctor"><DoctorPatients /></ProtectedRoute>} />
      <Route path="/doctor/records" element={<ProtectedRoute role="doctor"><DoctorMedicalRecords /></ProtectedRoute>} />

      <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/appointments" element={<ProtectedRoute role="admin"><AdminAppointments /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/availability" element={<ProtectedRoute role="admin"><AdminAvailability /></ProtectedRoute>} />
      <Route path="/admin/lab" element={<ProtectedRoute role="admin"><AdminLabReports /></ProtectedRoute>} />
      <Route path="/admin/assistance" element={<ProtectedRoute role="admin"><AdminAssistance /></ProtectedRoute>} />

      <Route path="/lab_worker/dashboard" element={<ProtectedRoute role="lab_worker"><LabDashboard /></ProtectedRoute>} />
    </Routes>
  );
}
