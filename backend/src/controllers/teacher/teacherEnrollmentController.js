import { eq } from "drizzle-orm";
import { db } from "../../db/db.js";
import { courses, semesters, student_courses, students } from "../../db/schema.js";

// GET /api/teacher/enrollments — automatically synchronized from student semesters.
export async function getAllEnrollments(req, res, next) {
  try {
    const rows = await db.select({
      student_id: students.student_id,
      student_name: students.first_name,
      student_last: students.last_name,
      current_semester: students.current_semester,
      course_id: courses.course_id,
      course_name: courses.course_name,
      category: courses.category,
      credits: courses.credits,
      semester_name: semesters.semester_name,
    }).from(student_courses)
      .innerJoin(students, eq(student_courses.student_id, students.student_id))
      .innerJoin(courses, eq(student_courses.course_id, courses.course_id))
      .innerJoin(semesters, eq(courses.semester_id, semesters.semester_id));
    res.json(rows);
  } catch (err) { next(err); }
}
