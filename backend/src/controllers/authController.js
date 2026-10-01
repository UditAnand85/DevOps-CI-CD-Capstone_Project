import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../db/db.js";
import { students, admins } from "../db/schema.js";

// ─── Student Login ────────────────────────────────────────────────────────────
// POST /api/auth/login
export async function studentLogin(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.username, username))
      .limit(1);

    if (!student) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const valid = await bcrypt.compare(password, student.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: student.student_id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return res.json({
      token,
      user: {
        id: student.student_id,
        username: student.username,
        first_name: student.first_name,
        last_name: student.last_name,
        email: student.email,
        current_semester: student.current_semester,
        role: "student",
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── Admin Login ──────────────────────────────────────────────────────────────
// POST /api/admin/login
export async function adminLogin(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.username, username))
      .limit(1);

    if (!admin) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: admin.admin_id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return res.json({
      token,
      user: {
        id: admin.admin_id,
        username: admin.username,
        role: "admin",
      },
    });
  } catch (err) {
    next(err);
  }
}
