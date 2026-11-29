import { Router } from "express";
import { authenticate, requireTeacher } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

// Teacher sub-controllers
import {
  getAllStudents,
  createStudent,
  importStudents,
  updateStudent,
  deleteStudent,
} from "../controllers/teacher/teacherStudentController.js";

import {
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getTeachers,
  getSemesters,
} from "../controllers/teacher/teacherCourseController.js";

import {
  getAllEnrollments,
} from "../controllers/teacher/teacherEnrollmentController.js";

import {
  getAllTimetables,
} from "../controllers/teacher/teacherTimetableController.js";

import {
  getStudentsByCourse,
  saveAttendance,
  getAttendanceHistory,
} from "../controllers/teacher/teacherAttendanceController.js";


const router = Router();

// ─── Public teacher auth ────────────────────────────────────────────────────────
// ─── All routes below require teacher JWT ──────────────────────────────────────
router.use(authenticate, requireTeacher);

// ── Students ──────────────────────────────────────────────────────────────────
router.get("/students",               getAllStudents);
router.post("/students",              createStudent);
router.post("/students/import",       upload.single("file"), importStudents);
router.put("/students/:id",           updateStudent);
router.delete("/students/:id",        deleteStudent);

// ── Courses ───────────────────────────────────────────────────────────────────
router.get("/courses",                getAllCourses);
router.get("/teachers",               getTeachers);
router.get("/semesters",              getSemesters);
router.post("/courses",               createCourse);
router.put("/courses/:id",            updateCourse);
router.delete("/courses/:id",         deleteCourse);

// ── Enrollments ───────────────────────────────────────────────────────────────
router.get("/enrollments",            getAllEnrollments);

// ── Timetable ─────────────────────────────────────────────────────────────────
router.get("/timetable",              getAllTimetables);

// ── Attendance ────────────────────────────────────────────────────────────────
router.get("/attendance/students",    getStudentsByCourse);
router.post("/attendance",            saveAttendance);
router.get("/attendance",             getAttendanceHistory);

export default router;
