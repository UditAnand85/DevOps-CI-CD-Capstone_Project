import { eq } from "drizzle-orm";
import { db } from "../db/db.js";
import { students, timetables, attendance, results, courses } from "../db/schema.js";

// GET /api/profile
export async function getProfile(req, res, next) {
  try {
    const [student] = await db
      .select({
        student_id: students.student_id,
        first_name: students.first_name,
        last_name: students.last_name,
        email: students.email,
        username: students.username,
        current_semester: students.current_semester,
      })
      .from(students)
      .where(eq(students.student_id, req.user.id))
      .limit(1);

    if (!student) return res.status(404).json({ error: "Student not found." });

    res.json(student);
  } catch (err) {
    next(err);
  }
}

// GET /api/timetable
export async function getTimetable(req, res, next) {
  try {
    const [student] = await db
      .select({ current_semester: students.current_semester })
      .from(students)
      .where(eq(students.student_id, req.user.id))
      .limit(1);

    if (!student) return res.status(404).json({ error: "Student not found." });

    const rows = await db
      .select({
        timetable_id: timetables.timetable_id,
        semester: timetables.semester,
        day_of_week: timetables.day_of_week,
        start_time: timetables.start_time,
        end_time: timetables.end_time,
        room_number: timetables.room_number,
        course_name: courses.course_name,
      })
      .from(timetables)
      .innerJoin(courses, eq(timetables.course_id, courses.course_id))
      .where(eq(timetables.semester, student.current_semester));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// GET /api/attendance
export async function getAttendance(req, res, next) {
  try {
    const rows = await db
      .select({
        attendance_id: attendance.attendance_id,
        date: attendance.date,
        status: attendance.status,
        course_name: courses.course_name,
      })
      .from(attendance)
      .innerJoin(courses, eq(attendance.course_id, courses.course_id))
      .where(eq(attendance.student_id, req.user.id))
      .orderBy(attendance.date);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// GET /api/results
export async function getResults(req, res, next) {
  try {
    const rows = await db
      .select({
        result_id: results.result_id,
        exam_type: results.exam_type,
        marks_obtained: results.marks_obtained,
        max_marks: results.max_marks,
        course_name: courses.course_name,
      })
      .from(results)
      .innerJoin(courses, eq(results.course_id, courses.course_id))
      .where(eq(results.student_id, req.user.id));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}
