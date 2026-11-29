import { eq } from "drizzle-orm";
import { course_teachers, courses, timetables } from "../db/schema.js";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const START_TIMES = ["09:00", "10:00", "11:00", "13:30", "14:30"];

export async function findAvailableTimetableSlot(tx, semesterId, teacherIds) {
  const existing = await tx.select({
    day_of_week: timetables.day_of_week,
    start_time: timetables.start_time,
    end_time: timetables.end_time,
    semester_id: courses.semester_id,
    teacher_id: course_teachers.teacher_id,
  }).from(timetables)
    .innerJoin(courses, eq(timetables.course_id, courses.course_id))
    .leftJoin(course_teachers, eq(courses.course_id, course_teachers.course_id));

  for (const day_of_week of WEEKDAYS) {
    for (let index = 0; index < START_TIMES.length; index++) {
      const start_time = START_TIMES[index];
      const hour = Number(start_time.slice(0, 2));
      const end_time = String(hour + 1).padStart(2, "0") + start_time.slice(2);
      const clash = existing.some((slot) => slot.day_of_week === day_of_week
        && slot.start_time.slice(0, 5) < end_time
        && slot.end_time.slice(0, 5) > start_time
        && (slot.semester_id === semesterId || (slot.teacher_id && teacherIds.includes(slot.teacher_id))));
      if (!clash) return { day_of_week, start_time, end_time, room_number: "B" + (100 + semesterId) };
    }
  }
  return null;
}
