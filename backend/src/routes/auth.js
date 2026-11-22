import { Router } from "express";
import {
  studentLogin,
  teacherLogin,
  adminLogin,
  studentRegister,
} from "../controllers/authController.js";

const router = Router();

// POST /api/auth/register (Restricted: Students can only be registered by teachers/admins)
router.post("/register", studentRegister);

// POST /api/auth/login (Default student login)
router.post("/login", studentLogin);

// Dedicated role-specific login endpoints
router.post("/student/login", studentLogin);
router.post("/teacher/login", teacherLogin);
router.post("/admin/login", adminLogin);

export default router;
