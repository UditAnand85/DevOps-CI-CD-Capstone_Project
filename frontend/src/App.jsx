import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

// Public
import Landing from './pages/Landing'
import Login   from './pages/Login'

// Student shell
import StudentLayout from './layouts/StudentLayout'
import Dashboard     from './pages/student/Dashboard'
import Timetable     from './pages/student/Timetable'
import Results       from './pages/student/Results'
import Attendance    from './pages/student/Attendance'

// Admin shell
import AdminLayout   from './layouts/AdminLayout'
import AdminDashboard    from './pages/admin/AdminDashboard'
import AdminStudents     from './pages/admin/AdminStudents'
import AdminCourses      from './pages/admin/AdminCourses'
import AdminEnrollments  from './pages/admin/AdminEnrollments'
import AdminTimetable    from './pages/admin/AdminTimetable'
import AdminAttendance   from './pages/admin/AdminAttendance'
import AdminResults      from './pages/admin/AdminResults'

function RequireStudent({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'student') return <Navigate to="/admin" replace />
  return children
}

function RequireAdmin({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin' && user.role !== 'teacher') return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"            element={<Landing />} />
          <Route path="/login"        element={<Login />} />
          <Route path="/admin/login"  element={<Login defaultRole="admin" />} />
          <Route path="/register"     element={<Navigate to="/login" replace />} />

          {/* Student — lives under /dashboard */}
          <Route path="/dashboard" element={<RequireStudent><StudentLayout /></RequireStudent>}>
            <Route index              element={<Dashboard />} />
            <Route path="timetable"  element={<Timetable />} />
            <Route path="results"    element={<Results />} />
            <Route path="attendance" element={<Attendance />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index                   element={<AdminDashboard />} />
            <Route path="students"         element={<AdminStudents />} />
            <Route path="courses"          element={<AdminCourses />} />
            <Route path="enrollments"      element={<AdminEnrollments />} />
            <Route path="timetable"        element={<AdminTimetable />} />
            <Route path="attendance"       element={<AdminAttendance />} />
            <Route path="results"          element={<AdminResults />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
