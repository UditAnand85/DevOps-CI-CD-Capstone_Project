import { Router } from "express";
import { studentLogin, adminLogin } from "../controllers/authController.js";

const router = Router();

// POST /api/auth/login
router.post("/login", studentLogin);

export default router;
