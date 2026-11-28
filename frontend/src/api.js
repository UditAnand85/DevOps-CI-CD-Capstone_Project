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
export const teacherLogin    = (data) => API.post('/api/auth/teacher/login', data)
export const adminLogin      = (data) => API.post('/api/auth/admin/login', data)
export const studentRegister = (data) => API.post('/api/auth/register', data)

// ---------- Student ----------
export const getProfile    = ()     => API.get('/api/student/profile')
export const getTimetable  = ()     => API.get('/api/student/timetable')
export const getAttendance = ()     => API.get('/api/student/attendance')
export const getResults    = ()     => API.get('/api/student/results')

// ---------- Admin – Students ----------
export const adminGetStudents    = ()           => API.get('/api/admin/students')
export const adminAddStudent     = (data)       => API.post('/api/admin/students', data)
export const adminUpdateStudent  = (id, data)   => API.put(`/api/admin/students/${id}`, data)
export const adminDeleteStudent  = (id)         => API.delete(`/api/admin/students/${id}`)
export const adminImportStudents = (formData)   =>
  API.post('/api/admin/students/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

// ---------- Admin – Courses ----------
export const adminGetCourses    = ()           => API.get('/api/admin/courses')
export const adminAddCourse     = (data)       => API.post('/api/admin/courses', data)
export const adminUpdateCourse  = (id, data)   => API.put(`/api/admin/courses/${id}`, data)
export const adminDeleteCourse  = (id)         => API.delete(`/api/admin/courses/${id}`)

// ---------- Admin – Enrollments ----------
export const adminGetEnrollments    = ()         => API.get('/api/admin/enrollments')
export const adminAddEnrollment     = (data)     => API.post('/api/admin/enrollments', data)
export const adminDeleteEnrollment  = (data)     => API.delete('/api/admin/enrollments', { data })
export const adminImportEnrollments = (formData) =>
  API.post('/api/admin/enrollments/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

// ---------- Admin – Timetable ----------
export const adminGetTimetable    = ()           => API.get('/api/admin/timetable')
export const adminAddTimetable    = (data)       => API.post('/api/admin/timetable', data)
export const adminUpdateTimetable = (id, data)   => API.put(`/api/admin/timetable/${id}`, data)
export const adminDeleteTimetable = (id)         => API.delete(`/api/admin/timetable/${id}`)

// ---------- Admin – Attendance ----------
export const adminGetAttendanceStudents = (courseId) =>
  API.get(`/api/admin/attendance/students?courseId=${courseId}`)
export const adminSaveAttendance        = (data)     => API.post('/api/admin/attendance', data)
export const adminGetAttendance         = ()         => API.get('/api/admin/attendance')
export const adminUpdateAttendance      = (id, data) => API.put(`/api/admin/attendance/${id}`, data)

// ---------- Admin – Results ----------
export const adminGetResultStudents = (courseId) =>
  API.get(`/api/admin/results/students?courseId=${courseId}`)
export const adminSaveResults       = (data)       => API.post('/api/admin/results', data)
export const adminGetResults        = ()           => API.get('/api/admin/results')
export const adminUpdateResult      = (id, data)   => API.put(`/api/admin/results/${id}`, data)
export const adminImportResults     = (formData)   =>
  API.post('/api/admin/results/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

export default API
