import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq, or, sql } from "drizzle-orm";
import { db } from "../db/db.js";
import { students, teachers } from "../db/schema.js";

// ─── Student Register (RESTRICTED) ──────────────────────────────────────────
// POST /api/auth/register
export async function studentRegister(req, res, next) {
  return res.status(403).json({
    error: "Registration is restricted. Students can only be registered by teachers.",
  });
}

// ─── Student Login ────────────────────────────────────────────────────────────
// POST /api/auth/login
export async function studentLogin(req, res, next) {
  try {
    const { username, email, identifier, login, password } = req.body;
    const loginIdentifier = (identifier || username || email || login || "").trim();

    if (!loginIdentifier || !password) {
      return res.status(400).json({ error: "Email/Username and password are required." });
    }

    const [student] = await db
      .select()
      .from(students)
      .where(
        or(
          eq(sql`lower(${students.username})`, loginIdentifier.toLowerCase()),
          eq(sql`lower(${students.email})`, loginIdentifier.toLowerCase())
        )
      )
      .limit(1);

    if (!student) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const valid = await bcrypt.compare(password, student.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    if (student.must_change_password) {
      return res.status(403).json({
        code: "FIRST_LOGIN_REQUIRED",
        error: "This account needs a password. Use New here to check your enrollment and choose one.",
      });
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

// POST /api/auth/teacher/login
export async function teacherLogin(req, res, next) {
  try {
    const { username, email, identifier, login, password } = req.body;
    const loginIdentifier = (identifier || username || email || login || "").trim();

    if (!loginIdentifier || !password) {
      return res.status(400).json({ error: "Email/Username and password are required." });
    }

    // 1. Check teachers table first
    let [teacher] = await db
      .select()
      .from(teachers)
      .where(
        or(
          eq(sql`lower(${teachers.username})`, loginIdentifier.toLowerCase()),
          eq(sql`lower(coalesce(${teachers.email}, ''))`, loginIdentifier.toLowerCase())
        )
      )
      .limit(1);

    if (!teacher) {
      return res.status(401).json({ error: "Invalid teacher credentials." });
    }

    const valid = await bcrypt.compare(password, teacher.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid teacher credentials." });
    }

    const token = jwt.sign(
      { id: teacher.teacher_id, role: "teacher" },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return res.json({
      token,
      user: {
        id: teacher.teacher_id,
        username: teacher.username,
        email: teacher.email,
        full_name: teacher.full_name || teacher.username,
        role: "teacher",
      },
    });
  } catch (err) {
    next(err);
  }
}
