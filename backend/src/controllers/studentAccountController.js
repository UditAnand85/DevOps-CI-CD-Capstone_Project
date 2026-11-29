import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq, sql } from "drizzle-orm";
import { db } from "../db/db.js";
import { students } from "../db/schema.js";

// POST /api/auth/student/check-enrollment
export async function checkStudentEnrollment(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!email) return res.status(400).json({ error: "Enter your student email." });

    const [student] = await db.select({ student_id: students.student_id })
      .from(students)
      .where(eq(sql`lower(${students.email})`, email))
      .limit(1);

    if (!student) return res.status(404).json({ error: "You are not enrolled yet" });
    return res.json({ eligible: true });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/student/activate
export async function activateStudent(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const newPassword = String(req.body.new_password || "");

    if (!email || newPassword.length < 8) {
      return res.status(400).json({ error: "Enter your student email and a password of at least 8 characters." });
    }

    const [student] = await db.select({
      student_id: students.student_id,
      username: students.username,
      email: students.email,
      first_name: students.first_name,
      last_name: students.last_name,
      current_semester: students.current_semester,
    }).from(students)
      .where(eq(sql`lower(${students.email})`, email))
      .limit(1);

    if (!student) return res.status(404).json({ error: "You are not enrolled yet" });

    const password_hash = await bcrypt.hash(newPassword, 12);
    const [updated] = await db.update(students)
      .set({ password_hash, must_change_password: false })
      .where(eq(students.student_id, student.student_id))
      .returning({ student_id: students.student_id });

    if (!updated) return res.status(404).json({ error: "You are not enrolled yet" });

    const token = jwt.sign(
      { id: student.student_id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return res.json({ token, user: { ...student, id: student.student_id, role: "student" } });
  } catch (err) {
    next(err);
  }
}
