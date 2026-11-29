import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

// Public
import Landing from './pages/Landing'
import Login   from './pages/Login'
import NewHere from './pages/NewHere'

// Student shell
import StudentLayout from './layouts/StudentLayout'
import Dashboard     from './pages/student/Dashboard'
import Timetable     from './pages/student/Timetable'
import Courses       from './pages/student/Courses'
import Attendance    from './pages/student/Attendance'

// Teacher shell
import TeacherLayout   from './layouts/TeacherLayout'
import TeacherDashboard    from './pages/teacher/TeacherDashboard'
import TeacherStudents     from './pages/teacher/TeacherStudents'
import TeacherCourses      from './pages/teacher/TeacherCourses'
import TeacherEnrollments  from './pages/teacher/TeacherEnrollments'
import TeacherTimetable    from './pages/teacher/TeacherTimetable'
import TeacherAttendance   from './pages/teacher/TeacherAttendance'

function RequireStudent({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'student') return <Navigate to="/teacher" replace />
  return children
}

function RequireTeacher({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'teacher') return <Navigate to="/dashboard" replace />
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
          <Route path="/new-here"     element={<NewHere />} />
          <Route path="/teacher/login"  element={<Login defaultRole="teacher" />} />
          <Route path="/register"     element={<Navigate to="/new-here" replace />} />

          {/* Student — lives under /dashboard */}
          <Route path="/dashboard" element={<RequireStudent><StudentLayout /></RequireStudent>}>
            <Route index              element={<Dashboard />} />
            <Route path="timetable"  element={<Timetable />} />
            <Route path="courses"    element={<Courses />} />
            <Route path="attendance" element={<Attendance />} />
          </Route>

          {/* Teacher */}
          <Route path="/teacher" element={<RequireTeacher><TeacherLayout /></RequireTeacher>}>
            <Route index                   element={<TeacherDashboard />} />
            <Route path="students"         element={<TeacherStudents />} />
            <Route path="courses"          element={<TeacherCourses />} />
            <Route path="enrollments"      element={<TeacherEnrollments />} />
            <Route path="timetable"        element={<TeacherTimetable />} />
            <Route path="attendance"       element={<TeacherAttendance />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
