import { and, eq, sql } from "drizzle-orm";
import { db } from "../../db/db.js";
import { attendance, students, courses, student_courses, course_teachers, timetables } from "../../db/schema.js";

async function isAssignedTeacher(courseId, teacherId) {
  const [assignment] = await db.select({ course_id: course_teachers.course_id }).from(course_teachers)
    .where(and(eq(course_teachers.course_id, courseId), eq(course_teachers.teacher_id, teacherId))).limit(1);
  return Boolean(assignment);
}

// GET /api/teacher/attendance/students?course_id=X
// Returns all students enrolled in a course (for marking attendance)
export async function getStudentsByCourse(req, res, next) {
  try {
    const { course_id } = req.query;

    if (!course_id) {
      return res.status(400).json({ error: "course_id query param is required." });
    }
    if (!await isAssignedTeacher(Number(course_id), req.user.id)) return res.status(403).json({ error: "You are not assigned to teach this course." });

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

// POST /api/teacher/attendance
// Body: { course_id, date, records: [{ student_id, status }] }
export async function saveAttendance(req, res, next) {
  try {
    const { course_id, date, records } = req.body;

    if (!course_id || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: "course_id, date, and records[] are required." });
    }

    if (!await isAssignedTeacher(Number(course_id), req.user.id)) return res.status(403).json({ error: "You are not assigned to teach this course." });

    const [schedule] = await db.select({ day_of_week: timetables.day_of_week }).from(timetables)
      .where(eq(timetables.course_id, Number(course_id))).limit(1);
    if (!schedule) return res.status(400).json({ error: "This course does not have a timetable entry." });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return res.status(400).json({ error: "Date must be in YYYY-MM-DD format." });
    const selectedDate = new Date(`${date}T00:00:00Z`);
    const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    if (Number.isNaN(selectedDate.valueOf()) || selectedDate.toISOString().slice(0, 10) !== date) {
      return res.status(400).json({ error: "Choose a valid class date." });
    }
    if (weekdays[selectedDate.getUTCDay()] !== schedule.day_of_week) {
      return res.status(400).json({ error: `This course is scheduled on ${schedule.day_of_week}. Choose a matching date.` });
    }

    const enrolled = await db.select({ student_id: student_courses.student_id }).from(student_courses)
      .where(eq(student_courses.course_id, Number(course_id)));
    const enrolledIds = new Set(enrolled.map(({ student_id }) => student_id));
    const submittedIds = records.map(({ student_id }) => Number(student_id));
    if (submittedIds.some((studentId) => !enrolledIds.has(studentId)) || new Set(submittedIds).size !== submittedIds.length) {
      return res.status(400).json({ error: "Attendance can only be recorded once for students enrolled in this course." });
    }
    if (submittedIds.length !== enrolledIds.size || [...enrolledIds].some((studentId) => !submittedIds.includes(studentId))) {
      return res.status(400).json({ error: "Load the full class roster and mark every student before saving." });
    }
    if (records.some(({ status }) => !["present", "absent", "late"].includes(status))) {
      return res.status(400).json({ error: "Attendance status must be present, absent, or late." });
    }

    const values = records.map(({ student_id, status }) => ({
      course_id: Number(course_id),
      student_id: Number(student_id),
      date,
      status,
    }));

    const saved = await db.insert(attendance).values(values).onConflictDoUpdate({
      target: [attendance.student_id, attendance.course_id, attendance.date],
      set: { status: sql`excluded.status` },
    }).returning();

    res.status(200).json({ saved: saved.length, message: "Attendance saved." });
  } catch (err) {
    next(err);
  }
}

// GET /api/teacher/attendance?course_id=X&date=YYYY-MM-DD
export async function getAttendanceHistory(req, res, next) {
  try {
    const { course_id, date } = req.query;

    const conditions = [];
    if (course_id) conditions.push(eq(attendance.course_id, Number(course_id)));
    if (date) conditions.push(eq(attendance.date, date));

    conditions.push(eq(course_teachers.teacher_id, req.user.id));
    const rows = await db
      .select({
        attendance_id: attendance.attendance_id,
        date: attendance.date,
        course_id: attendance.course_id,
        status: attendance.status,
        course_name: courses.course_name,
        first_name: students.first_name,
        last_name: students.last_name,
        student_id: attendance.student_id,
      })
      .from(attendance)
      .innerJoin(courses, eq(attendance.course_id, courses.course_id))
      .innerJoin(students, eq(attendance.student_id, students.student_id))
      .innerJoin(course_teachers, eq(attendance.course_id, course_teachers.course_id))
      .where(and(...conditions));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

