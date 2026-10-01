import { Router } from "express";
import { authenticate, requireStudent } from "../middleware/auth.js";
import {
  getProfile,
  getTimetable,
  getAttendance,
  getResults,
} from "../controllers/studentController.js";

const router = Router();

// All student routes require a valid student JWT
router.use(authenticate, requireStudent);

router.get("/profile",    getProfile);
router.get("/timetable",  getTimetable);
router.get("/attendance", getAttendance);
router.get("/results",    getResults);

export default router;
