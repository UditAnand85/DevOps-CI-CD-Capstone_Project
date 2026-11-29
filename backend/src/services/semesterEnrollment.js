import { eq } from "drizzle-orm";
import { courses, student_courses } from "../db/schema.js";

export async function syncStudentCourses(tx, studentId, semesterId) {
  await tx.delete(student_courses).where(eq(student_courses.student_id, studentId));
  const semesterCourses = await tx
    .select({ course_id: courses.course_id })
    .from(courses)
    .where(eq(courses.semester_id, semesterId));

  if (semesterCourses.length) {
    await tx.insert(student_courses).values(
      semesterCourses.map(({ course_id }) => ({ student_id: studentId, course_id }))
    ).onConflictDoNothing();
  }
}
