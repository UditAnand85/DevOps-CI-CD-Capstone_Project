import { and, eq } from "drizzle-orm";
import fs from "fs";
import csvParser from "csv-parser";
import ExcelJS from "exceljs";
import { db } from "../../db/db.js";
import { student_courses, students, courses } from "../../db/schema.js";

// GET /api/admin/enrollments
export async function getAllEnrollments(req, res, next) {
  try {
    const rows = await db
      .select({
        student_id: student_courses.student_id,
        course_id: student_courses.course_id,
        student_name: students.first_name,
        student_last: students.last_name,
        course_name: courses.course_name,
      })
      .from(student_courses)
      .innerJoin(students, eq(student_courses.student_id, students.student_id))
      .innerJoin(courses, eq(student_courses.course_id, courses.course_id));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/enrollments
export async function enrollStudent(req, res, next) {
  try {
    const { student_id, course_id } = req.body;

    if (!student_id || !course_id) {
      return res.status(400).json({ error: "student_id and course_id are required." });
    }

    await db
      .insert(student_courses)
      .values({ student_id: Number(student_id), course_id: Number(course_id) })
      .onConflictDoNothing();

    res.status(201).json({ message: "Student enrolled successfully." });
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/enrollments/import
export async function importEnrollments(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });

    const filePath = req.file.path;
    const ext = req.file.originalname.split(".").pop().toLowerCase();
    let rows = [];

    if (ext === "csv") {
      rows = await new Promise((resolve, reject) => {
        const data = [];
        fs.createReadStream(filePath)
          .pipe(csvParser())
          .on("data", (r) => data.push(r))
          .on("end", () => resolve(data))
          .on("error", reject);
      });
    } else {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);
      const sheet = workbook.worksheets[0];
      const headers = [];
      sheet.getRow(1).eachCell((cell) => headers.push(cell.value));
      sheet.eachRow((row, rowNum) => {
        if (rowNum === 1) return;
        const obj = {};
        row.eachCell((cell, colNum) => { obj[headers[colNum - 1]] = cell.value; });
        rows.push(obj);
      });
    }

    fs.unlinkSync(filePath);

    let inserted = 0;
    const errors = [];

    for (const row of rows) {
      const { student_id, course_id } = row;
      if (!student_id || !course_id) {
        errors.push({ row, reason: "Missing student_id or course_id." });
        continue;
      }
      try {
        await db
          .insert(student_courses)
          .values({ student_id: Number(student_id), course_id: Number(course_id) })
          .onConflictDoNothing();
        inserted++;
      } catch (e) {
        errors.push({ row, reason: e.message });
      }
    }

    res.status(201).json({ inserted, errors });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/admin/enrollments
export async function unenrollStudent(req, res, next) {
  try {
    const { student_id, course_id } = req.body;

    if (!student_id || !course_id) {
      return res.status(400).json({ error: "student_id and course_id are required." });
    }

    const [deleted] = await db
      .delete(student_courses)
      .where(
        and(
          eq(student_courses.student_id, Number(student_id)),
          eq(student_courses.course_id, Number(course_id))
        )
      )
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: "Enrollment not found." });
    }

    res.json({ message: "Student unenrolled successfully." });
  } catch (err) {
    next(err);
  }
}
