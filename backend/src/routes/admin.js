import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { adminLogin } from "../controllers/authController.js";

// Admin sub-controllers
import {
  getAllStudents,
  createStudent,
  importStudents,
  updateStudent,
  deleteStudent,
} from "../controllers/admin/adminStudentController.js";

import {
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/admin/adminCourseController.js";

import {
  getAllEnrollments,
  enrollStudent,
  importEnrollments,
  unenrollStudent,
} from "../controllers/admin/adminEnrollmentController.js";

import {
  getAllTimetables,
  createTimetable,
  updateTimetable,
  deleteTimetable,
} from "../controllers/admin/adminTimetableController.js";

import {
  getStudentsByCourse,
  saveAttendance,
  getAttendanceHistory,
  updateAttendance,
} from "../controllers/admin/adminAttendanceController.js";

import {
  getStudentsForResults,
  saveResults,
  importResults,
  getResults,
  updateResult,
} from "../controllers/admin/adminResultController.js";

const router = Router();

// ─── Public admin auth ────────────────────────────────────────────────────────
router.post("/login", adminLogin);

// ─── All routes below require admin JWT ──────────────────────────────────────
router.use(authenticate, requireAdmin);

// ── Students ──────────────────────────────────────────────────────────────────
router.get("/students",               getAllStudents);
router.post("/students",              createStudent);
router.post("/students/import",       upload.single("file"), importStudents);
router.put("/students/:id",           updateStudent);
router.delete("/students/:id",        deleteStudent);

// ── Courses ───────────────────────────────────────────────────────────────────
router.get("/courses",                getAllCourses);
router.post("/courses",               createCourse);
router.put("/courses/:id",            updateCourse);
router.delete("/courses/:id",         deleteCourse);

// ── Enrollments ───────────────────────────────────────────────────────────────
router.get("/enrollments",            getAllEnrollments);
router.post("/enrollments",           enrollStudent);
router.post("/enrollments/import",    upload.single("file"), importEnrollments);
router.delete("/enrollments",         unenrollStudent);

// ── Timetable ─────────────────────────────────────────────────────────────────
router.get("/timetable",              getAllTimetables);
router.post("/timetable",             createTimetable);
router.put("/timetable/:id",          updateTimetable);
router.delete("/timetable/:id",       deleteTimetable);

// ── Attendance ────────────────────────────────────────────────────────────────
router.get("/attendance/students",    getStudentsByCourse);
router.post("/attendance",            saveAttendance);
router.get("/attendance",             getAttendanceHistory);
router.put("/attendance/:id",         updateAttendance);

// ── Results ───────────────────────────────────────────────────────────────────
router.get("/results/students",       getStudentsForResults);
router.post("/results",               saveResults);
router.post("/results/import",        upload.single("file"), importResults);
router.get("/results",                getResults);
router.put("/results/:id",            updateResult);

export default router;
