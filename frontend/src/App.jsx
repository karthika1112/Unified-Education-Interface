import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import LandingPage from './components/LandingPage.jsx';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { LayoutProvider } from './context/LayoutContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Lazy-loaded Admin Components
const AdminDashboard = lazy(() => import('./components/AdminDashboard.jsx'));
const UserManagement = lazy(() => import('./components/UserManagement.jsx'));
const DepartmentManagement = lazy(() => import('./components/DepartmentManagement.jsx'));
const SubjectManagement = lazy(() => import('./components/SubjectManagement.jsx'));
const AssignmentManagement = lazy(() => import('./components/AssignmentManagement.jsx'));
const EnrollmentManagement = lazy(() => import('./components/EnrollmentManagement.jsx'));
const AnnouncementManagement = lazy(() => import('./components/AnnouncementManagement.jsx'));
const AdminReports = lazy(() => import('./components/AdminReports.jsx'));
const Profile = lazy(() => import('./components/Profile.jsx'));

// Lazy-loaded Teacher Components
const TeacherDashboard = lazy(() => import('./components/TeacherDashboard.jsx'));
const MySubjects = lazy(() => import('./components/MySubjects.jsx'));
const StudyMaterials = lazy(() => import('./components/StudyMaterials.jsx'));
const TeacherAssignments = lazy(() => import('./components/TeacherAssignments.jsx'));
const TeacherAttendance = lazy(() => import('./components/TeacherAttendance.jsx'));
const TeacherMarks = lazy(() => import('./components/TeacherMarks.jsx'));
const TeacherProfile = lazy(() => import('./components/TeacherProfile.jsx'));

// Lazy-loaded Student Components
const StudentDashboard = lazy(() => import('./components/StudentDashboard.jsx'));
const StudentMaterials = lazy(() => import('./components/StudentMaterials.jsx'));
const StudentAssignments = lazy(() => import('./components/StudentAssignments.jsx'));
const StudentAttendance = lazy(() => import('./components/StudentAttendance.jsx'));
const StudentMarks = lazy(() => import('./components/StudentMarks.jsx'));
const StudentProfile = lazy(() => import('./components/StudentProfile.jsx'));

const PageLoader = () => (
  <div
    className="loading-screen"
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: '0.75rem',
      color: 'var(--primary-600)',
      fontWeight: 600,
    }}
  >
    <p>Loading workspace…</p>
  </div>
);

const PUBLIC_NAVBAR_ROUTES = new Set(['/', '/login', '/register']);

function App() {
  const { isInitializing } = useAuth();
  const { pathname } = useLocation();
  const showPublicNavbar = PUBLIC_NAVBAR_ROUTES.has(pathname);

  if (isInitializing) {
    return (
      <div className="loading-screen">
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <LayoutProvider>
      <div className="app">
        {showPublicNavbar && <Navbar />}
        <Suspense fallback={<PageLoader />}>
        <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Admin routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/departments"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DepartmentManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/subjects"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <SubjectManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/assignments"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AssignmentManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/enrollments"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <EnrollmentManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/announcements"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AnnouncementManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Protected Teacher routes */}
        <Route
          path="/teacher/dashboard"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/subjects"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <MySubjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/materials"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <StudyMaterials />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/assignments"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherAssignments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/attendance"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/marks"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherMarks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/profile"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherProfile />
            </ProtectedRoute>
          }
        />

        {/* Protected Student routes */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/materials"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentMaterials />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/assignments"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAssignments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/attendance"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/marks"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentMarks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentProfile />
            </ProtectedRoute>
          }
        />

        {/* Fallback for unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </div>
    </LayoutProvider>
  );
}

export default App;
