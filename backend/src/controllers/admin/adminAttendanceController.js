import { and, eq } from "drizzle-orm";
import { db } from "../../db/db.js";
import { attendance, students, courses, student_courses } from "../../db/schema.js";

// GET /api/admin/attendance/students?course_id=X
// Returns all students enrolled in a course (for marking attendance)
export async function getStudentsByCourse(req, res, next) {
  try {
    const { course_id } = req.query;

    if (!course_id) {
      return res.status(400).json({ error: "course_id query param is required." });
    }

    const rows = await db
      .select({
        student_id: students.student_id,
        first_name: students.first_name,
        last_name: students.last_name,
        username: students.username,
      })
      .from(student_courses)
      .innerJoin(students, eq(student_courses.student_id, students.student_id))
      .where(eq(student_courses.course_id, Number(course_id)));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/attendance
// Body: { course_id, date, records: [{ student_id, status }] }
export async function saveAttendance(req, res, next) {
  try {
    const { course_id, date, records } = req.body;

    if (!course_id || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: "course_id, date, and records[] are required." });
    }

    const values = records.map(({ student_id, status }) => ({
      course_id: Number(course_id),
      student_id: Number(student_id),
      date,
      status,
    }));

    const inserted = await db.insert(attendance).values(values).returning();

    res.status(201).json({ saved: inserted.length });
  } catch (err) {
    next(err);
  }
}

// GET /api/admin/attendance?course_id=X&date=YYYY-MM-DD
export async function getAttendanceHistory(req, res, next) {
  try {
    const { course_id, date } = req.query;

    const conditions = [];
    if (course_id) conditions.push(eq(attendance.course_id, Number(course_id)));
    if (date) conditions.push(eq(attendance.date, date));

    const rows = await db
      .select({
        attendance_id: attendance.attendance_id,
        date: attendance.date,
        status: attendance.status,
        course_name: courses.course_name,
        first_name: students.first_name,
        last_name: students.last_name,
        student_id: attendance.student_id,
      })
      .from(attendance)
      .innerJoin(courses, eq(attendance.course_id, courses.course_id))
      .innerJoin(students, eq(attendance.student_id, students.student_id))
      .where(conditions.length ? and(...conditions) : undefined);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/attendance/:id
export async function updateAttendance(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!status) return res.status(400).json({ error: "status is required." });

    const [updated] = await db
      .update(attendance)
      .set({ status })
      .where(eq(attendance.attendance_id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Attendance record not found." });

    res.json(updated);
  } catch (err) {
    next(err);
  }
}
