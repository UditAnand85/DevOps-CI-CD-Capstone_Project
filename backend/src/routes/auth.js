import { Router } from "express";
import {
  studentLogin,
  teacherLogin,
  studentRegister,
} from "../controllers/authController.js";

import { activateStudent, checkStudentEnrollment } from "../controllers/studentAccountController.js";

const router = Router();

// POST /api/auth/register (Restricted: Students can only be registered by teachers)
router.post("/register", studentRegister);

// POST /api/auth/login (Default student login)
router.post("/login", studentLogin);

// Dedicated role-specific login endpoints
router.post("/student/login", studentLogin);
router.post("/teacher/login", teacherLogin);
router.post("/student/check-enrollment", checkStudentEnrollment);
router.post("/student/activate", activateStudent);

export default router;
