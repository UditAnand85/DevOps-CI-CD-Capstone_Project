import { and, eq } from "drizzle-orm";
import { db } from "../db/db.js";
import { students, timetables, attendance, courses, student_courses, semesters, course_teachers, teachers } from "../db/schema.js";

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
        semester: courses.semester_id,
        day_of_week: timetables.day_of_week,
        start_time: timetables.start_time,
        end_time: timetables.end_time,
        room_number: timetables.room_number,
        course_name: courses.course_name,
      })
      .from(timetables)
      .innerJoin(courses, eq(timetables.course_id, courses.course_id))
      .innerJoin(student_courses, and(
        eq(student_courses.course_id, courses.course_id),
        eq(student_courses.student_id, req.user.id)
      ))
      .where(eq(courses.semester_id, student.current_semester));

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
        course_id: attendance.course_id,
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

// GET /api/student/courses
export async function getCourses(req, res, next) {
  try {
    const rows = await db.select({
      course_id: courses.course_id,
      course_name: courses.course_name,
      credits: courses.credits,
      category: courses.category,
      semester_id: courses.semester_id,
      semester_name: semesters.semester_name,
      teacher_name: teachers.full_name,
      teacher_username: teachers.username,
    }).from(student_courses)
      .innerJoin(courses, eq(student_courses.course_id, courses.course_id))
      .innerJoin(semesters, eq(courses.semester_id, semesters.semester_id))
      .leftJoin(course_teachers, eq(courses.course_id, course_teachers.course_id))
      .leftJoin(teachers, eq(course_teachers.teacher_id, teachers.teacher_id))
      .where(eq(student_courses.student_id, req.user.id))
      .orderBy(courses.course_name);

    const grouped = new Map();
    for (const row of rows) {
      const course = grouped.get(row.course_id) || {
        course_id: row.course_id,
        course_name: row.course_name,
        credits: row.credits,
        category: row.category,
        semester_id: row.semester_id,
        semester_name: row.semester_name,
        teachers: [],
      };
      const teacher = row.teacher_name || row.teacher_username;
      if (teacher && !course.teachers.includes(teacher)) course.teachers.push(teacher);
      grouped.set(row.course_id, course);
    }
    res.json([...grouped.values()]);
  } catch (err) { next(err); }
}
