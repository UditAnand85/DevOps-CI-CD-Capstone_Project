import { and, eq, ne } from "drizzle-orm";
import { db } from "../../db/db.js";
import { course_teachers, courses, semesters, teachers, students, student_courses, timetables } from "../../db/schema.js";
import { findAvailableTimetableSlot } from "../../services/timetableSlots.js";

function normalizeTeacherIds(value) {
  return [...new Set((Array.isArray(value) ? value : []).map(Number).filter(Number.isInteger))];
}

async function replaceCourseTeachers(tx, courseId, teacherIds) {
  await tx.delete(course_teachers).where(eq(course_teachers.course_id, courseId));
  if (teacherIds.length) {
    await tx.insert(course_teachers).values(teacherIds.map((teacher_id) => ({ course_id: courseId, teacher_id })));
  }
}

// GET /api/teacher/courses
export async function getAllCourses(req, res, next) {
  try {
    const [rows, assignments, scheduleRows] = await Promise.all([
      db.select({
        course_id: courses.course_id,
        course_name: courses.course_name,
        credits: courses.credits,
        category: courses.category,
        semester_id: courses.semester_id,
        semester_name: semesters.semester_name,
      }).from(courses).innerJoin(semesters, eq(courses.semester_id, semesters.semester_id)),
      db.select({ course_id: course_teachers.course_id, teacher_id: teachers.teacher_id, teacher_name: teachers.full_name, username: teachers.username })
        .from(course_teachers).innerJoin(teachers, eq(course_teachers.teacher_id, teachers.teacher_id)),
      db.select({ course_id: timetables.course_id, day_of_week: timetables.day_of_week, start_time: timetables.start_time, end_time: timetables.end_time, room_number: timetables.room_number }).from(timetables),
    ]);
    const byCourse = new Map();
    const scheduleByCourse = new Map(scheduleRows.map((schedule) => [schedule.course_id, schedule]));
    for (const assignment of assignments) {
      const list = byCourse.get(assignment.course_id) || [];
      list.push({ teacher_id: assignment.teacher_id, name: assignment.teacher_name || assignment.username });
      byCourse.set(assignment.course_id, list);
    }
    res.json(rows.map((course) => ({
      ...course,
      teachers: byCourse.get(course.course_id) || [],
      teacher_ids: (byCourse.get(course.course_id) || []).map(({ teacher_id }) => teacher_id),
      taught_by_me: (byCourse.get(course.course_id) || []).some(({ teacher_id }) => teacher_id === req.user.id),
      ...(scheduleByCourse.get(course.course_id) || {}),
    })));
  } catch (err) { next(err); }
}

export async function getTeachers(req, res, next) {
  try {
    res.json(await db.select({ teacher_id: teachers.teacher_id, username: teachers.username, full_name: teachers.full_name }).from(teachers));
  } catch (err) { next(err); }
}

export async function getSemesters(req, res, next) {
  try { res.json(await db.select().from(semesters).orderBy(semesters.semester_id)); }
  catch (err) { next(err); }
}

// POST /api/teacher/courses
export async function createCourse(req, res, next) {
  try {
    const { course_name, credits, semester_id, category = "major", teacher_ids = [] } = req.body;
    const semester = Number(semester_id);
    const teacherIds = normalizeTeacherIds(teacher_ids);
    if (!course_name?.trim() || !Number.isInteger(semester) || semester < 1 || semester > 8) {
      return res.status(400).json({ error: "Course name and a semester from 1 to 8 are required." });
    }
    if (!["major", "minor"].includes(category)) return res.status(400).json({ error: "Category must be major or minor." });
    const courseCredits = Number(credits ?? (category === "major" ? 4 : 2));
    if (!Number.isInteger(courseCredits) || courseCredits < 1 || courseCredits > 10) return res.status(400).json({ error: "Credits must be between 1 and 10." });

    const course = await db.transaction(async (tx) => {
      const scheduleSlot = await findAvailableTimetableSlot(tx, semester, teacherIds);
      if (!scheduleSlot) return null;
      const [created] = await tx.insert(courses).values({ course_name: course_name.trim(), semester_id: semester, category, credits: courseCredits }).returning();
      await replaceCourseTeachers(tx, created.course_id, teacherIds);
      await tx.insert(timetables).values({ course_id: created.course_id, ...scheduleSlot });
      const studentsInSemester = await tx.select({ student_id: students.student_id })
        .from(students).where(eq(students.current_semester, semester));
      if (studentsInSemester.length) await tx.insert(student_courses)
        .values(studentsInSemester.map(({ student_id }) => ({ student_id, course_id: created.course_id }))).onConflictDoNothing();
      return created;
    });
    if (!course) return res.status(409).json({ error: "No clash-free timetable period is available for this course and its teachers." });
    res.status(201).json(course);
  } catch (err) { next(err); }
}

// PUT /api/teacher/courses/:id
export async function updateCourse(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { course_name, credits, semester_id, category, teacher_ids } = req.body;
    const updateData = {};
    if (course_name !== undefined) updateData.course_name = String(course_name).trim();
    if (credits !== undefined) updateData.credits = Number(credits);
    if (semester_id !== undefined) updateData.semester_id = Number(semester_id);
    if (category !== undefined) updateData.category = category;
    if (updateData.semester_id && (updateData.semester_id < 1 || updateData.semester_id > 8)) return res.status(400).json({ error: "Semester must be from 1 to 8." });
    if (updateData.category && !["major", "minor"].includes(updateData.category)) return res.status(400).json({ error: "Category must be major or minor." });
    if (updateData.credits !== undefined && (!Number.isInteger(updateData.credits) || updateData.credits < 1 || updateData.credits > 10)) return res.status(400).json({ error: "Credits must be between 1 and 10." });

    const teacherIds = teacher_ids === undefined ? null : normalizeTeacherIds(teacher_ids);
    const updated = await db.transaction(async (tx) => {
      const [course] = await tx.update(courses).set(updateData).where(eq(courses.course_id, id)).returning();
      if (!course) return null;
      if (teacherIds) await replaceCourseTeachers(tx, id, teacherIds);
      if (updateData.semester_id !== undefined) {
        const studentsInSemester = await tx.select({ student_id: students.student_id }).from(students).where(eq(students.current_semester, updateData.semester_id));
        if (studentsInSemester.length) await tx.insert(student_courses).values(studentsInSemester.map(({ student_id }) => ({ student_id, course_id: id }))).onConflictDoNothing();
        const studentsOutsideSemester = await tx.select({ student_id: student_courses.student_id }).from(student_courses)
          .innerJoin(students, eq(student_courses.student_id, students.student_id))
          .where(and(eq(student_courses.course_id, id), ne(students.current_semester, updateData.semester_id)));
        for (const { student_id } of studentsOutsideSemester) {
          await tx.delete(student_courses).where(and(eq(student_courses.student_id, student_id), eq(student_courses.course_id, id)));
        }
      }
      return course;
    });
    if (!updated) return res.status(404).json({ error: "Course not found." });
    res.json(updated);
  } catch (err) { next(err); }
}

// DELETE /api/teacher/courses/:id
export async function deleteCourse(req, res, next) {
  try {
    const [deleted] = await db.delete(courses).where(eq(courses.course_id, Number(req.params.id))).returning();
    if (!deleted) return res.status(404).json({ error: "Course not found." });
    res.json({ message: "Course deleted successfully." });
  } catch (err) { next(err); }
}
