import { eq } from "drizzle-orm";
import { db } from "../../db/db.js";
import { courses } from "../../db/schema.js";

// GET /api/admin/courses
export async function getAllCourses(req, res, next) {
  try {
    const rows = await db.select().from(courses);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/courses
export async function createCourse(req, res, next) {
  try {
    const { course_name, credits } = req.body;

    if (!course_name) {
      return res.status(400).json({ error: "course_name is required." });
    }

    const [newCourse] = await db
      .insert(courses)
      .values({ course_name, credits: credits ?? 3 })
      .returning();

    res.status(201).json(newCourse);
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/courses/:id
export async function updateCourse(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { course_name, credits } = req.body;

    const updateData = {};
    if (course_name) updateData.course_name = course_name;
    if (credits !== undefined) updateData.credits = Number(credits);

    const [updated] = await db
      .update(courses)
      .set(updateData)
      .where(eq(courses.course_id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Course not found." });

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/admin/courses/:id
export async function deleteCourse(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [deleted] = await db
      .delete(courses)
      .where(eq(courses.course_id, id))
      .returning();

    if (!deleted) return res.status(404).json({ error: "Course not found." });

    res.json({ message: "Course deleted successfully." });
  } catch (err) {
    next(err);
  }
}
