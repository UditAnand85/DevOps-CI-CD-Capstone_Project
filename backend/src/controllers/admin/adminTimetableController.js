import { eq } from "drizzle-orm";
import { db } from "../../db/db.js";
import { timetables, courses } from "../../db/schema.js";

// GET /api/admin/timetable
export async function getAllTimetables(req, res, next) {
  try {
    const rows = await db
      .select({
        timetable_id: timetables.timetable_id,
        semester: timetables.semester,
        day_of_week: timetables.day_of_week,
        start_time: timetables.start_time,
        end_time: timetables.end_time,
        room_number: timetables.room_number,
        course_name: courses.course_name,
        course_id: timetables.course_id,
      })
      .from(timetables)
      .innerJoin(courses, eq(timetables.course_id, courses.course_id));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/timetable
export async function createTimetable(req, res, next) {
  try {
    const { semester, course_id, day_of_week, start_time, end_time, room_number } =
      req.body;

    if (!semester || !course_id || !day_of_week || !start_time || !end_time) {
      return res.status(400).json({ error: "All fields except room_number are required." });
    }

    const [entry] = await db
      .insert(timetables)
      .values({
        semester: Number(semester),
        course_id: Number(course_id),
        day_of_week,
        start_time,
        end_time,
        room_number: room_number || null,
      })
      .returning();

    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/timetable/:id
export async function updateTimetable(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { semester, course_id, day_of_week, start_time, end_time, room_number } =
      req.body;

    const updateData = {};
    if (semester !== undefined) updateData.semester = Number(semester);
    if (course_id !== undefined) updateData.course_id = Number(course_id);
    if (day_of_week) updateData.day_of_week = day_of_week;
    if (start_time) updateData.start_time = start_time;
    if (end_time) updateData.end_time = end_time;
    if (room_number !== undefined) updateData.room_number = room_number;

    const [updated] = await db
      .update(timetables)
      .set(updateData)
      .where(eq(timetables.timetable_id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Timetable entry not found." });

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/admin/timetable/:id
export async function deleteTimetable(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [deleted] = await db
      .delete(timetables)
      .where(eq(timetables.timetable_id, id))
      .returning();

    if (!deleted) return res.status(404).json({ error: "Timetable entry not found." });

    res.json({ message: "Timetable entry deleted successfully." });
  } catch (err) {
    next(err);
  }
}
