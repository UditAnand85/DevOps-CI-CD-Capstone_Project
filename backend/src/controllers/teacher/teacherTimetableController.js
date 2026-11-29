import { and, eq } from "drizzle-orm";
import { db } from "../../db/db.js";
import { course_teachers, courses, semesters, timetables } from "../../db/schema.js";

// GET /api/teacher/timetable — only the logged-in teacher's assigned courses.
export async function getAllTimetables(req, res, next) {
  try {
    const rows = await db.select({
      timetable_id: timetables.timetable_id,
      semester_id: courses.semester_id,
      semester_name: semesters.semester_name,
      course_id: courses.course_id,
      course_name: courses.course_name,
      category: courses.category,
      day_of_week: timetables.day_of_week,
      start_time: timetables.start_time,
      end_time: timetables.end_time,
      room_number: timetables.room_number,
    }).from(timetables)
      .innerJoin(courses, eq(timetables.course_id, courses.course_id))
      .innerJoin(semesters, eq(courses.semester_id, semesters.semester_id))
      .innerJoin(course_teachers, and(
        eq(course_teachers.course_id, courses.course_id),
        eq(course_teachers.teacher_id, req.user.id)
      ));
    res.json(rows);
  } catch (err) { next(err); }
}
