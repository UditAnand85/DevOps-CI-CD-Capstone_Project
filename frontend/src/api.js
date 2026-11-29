// Central Axios instance + all API calls
import axios from 'axios'

const API = axios.create({
  // Use the same origin by default. Vite proxies /api in development and
  // the production Nginx container proxies it to the backend service.
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ---------- Auth ----------
export const studentLogin    = (data) => API.post('/api/auth/student/login', data)
export const checkStudentEnrollment = (data) => API.post('/api/auth/student/check-enrollment', data)
export const activateStudent = (data) => API.post('/api/auth/student/activate', data)
export const teacherLogin    = (data) => API.post('/api/auth/teacher/login', data)
export const studentRegister = (data) => API.post('/api/auth/register', data)

// ---------- Student ----------
export const getProfile    = ()     => API.get('/api/student/profile')
export const getTimetable  = ()     => API.get('/api/student/timetable')
export const getAttendance = ()     => API.get('/api/student/attendance')
export const getStudentCourses = () => API.get('/api/student/courses')

// ---------- Teacher – Students ----------
export const teacherGetStudents    = ()           => API.get('/api/teacher/students')
export const teacherAddStudent     = (data)       => API.post('/api/teacher/students', data)
export const teacherUpdateStudent  = (id, data)   => API.put(`/api/teacher/students/${id}`, data)
export const teacherDeleteStudent  = (id)         => API.delete(`/api/teacher/students/${id}`)
export const teacherImportStudents = (formData)   =>
  API.post('/api/teacher/students/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

// ---------- Teacher – Courses ----------
export const teacherGetCourses    = ()           => API.get('/api/teacher/courses')
export const teacherGetTeachers   = ()           => API.get('/api/teacher/teachers')
export const teacherGetSemesters  = ()           => API.get('/api/teacher/semesters')
export const teacherAddCourse     = (data)       => API.post('/api/teacher/courses', data)
export const teacherUpdateCourse  = (id, data)   => API.put(`/api/teacher/courses/${id}`, data)
export const teacherDeleteCourse  = (id)         => API.delete(`/api/teacher/courses/${id}`)

// ---------- Teacher – Enrollments ----------
export const teacherGetEnrollments    = ()         => API.get('/api/teacher/enrollments')

// ---------- Teacher – Timetable ----------
export const teacherGetTimetable    = ()           => API.get('/api/teacher/timetable')

// ---------- Teacher – Attendance ----------
export const teacherGetAttendanceStudents = (courseId) =>
  API.get(`/api/teacher/attendance/students?course_id=${courseId}`)
export const teacherSaveAttendance        = (data)     => API.post('/api/teacher/attendance', data)
export const teacherGetAttendance         = (params)   => API.get('/api/teacher/attendance', { params })


export default API
