import { and, eq } from "drizzle-orm";
import fs from "fs";
import csvParser from "csv-parser";
import ExcelJS from "exceljs";
import { db } from "../../db/db.js";
import { results, students, courses, student_courses } from "../../db/schema.js";

// GET /api/admin/results/students?course_id=X
// Loads students enrolled in a course for entering marks
export async function getStudentsForResults(req, res, next) {
  try {
    const { course_id } = req.query;

    if (!course_id) {
      return res.status(400).json({ error: "course_id query param is required." });
    }

    const rows = await db
      .select({
        student_id: students.student_id,
        first_name: students.first_name,
        last_name: students.last_name,
      })
      .from(student_courses)
      .innerJoin(students, eq(student_courses.student_id, students.student_id))
      .where(eq(student_courses.course_id, Number(course_id)));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/results
// Body: { course_id, exam_type, max_marks, records: [{ student_id, marks_obtained }] }
export async function saveResults(req, res, next) {
  try {
    const { course_id, exam_type, max_marks, records } = req.body;

    if (!course_id || !exam_type || !max_marks || !Array.isArray(records) || records.length === 0) {
      return res
        .status(400)
        .json({ error: "course_id, exam_type, max_marks, and records[] are required." });
    }

    const values = records.map(({ student_id, marks_obtained }) => ({
      course_id: Number(course_id),
      exam_type,
      max_marks: Number(max_marks),
      student_id: Number(student_id),
      marks_obtained: Number(marks_obtained),
    }));

    const inserted = await db.insert(results).values(values).returning();

    res.status(201).json({ saved: inserted.length });
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/results/import — CSV or Excel
export async function importResults(req, res, next) {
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
      const { student_id, course_id, exam_type, marks_obtained, max_marks } = row;
      if (!student_id || !course_id || !exam_type || marks_obtained == null || !max_marks) {
        errors.push({ row, reason: "Missing required fields." });
        continue;
      }
      try {
        await db.insert(results).values({
          student_id: Number(student_id),
          course_id: Number(course_id),
          exam_type,
          marks_obtained: Number(marks_obtained),
          max_marks: Number(max_marks),
        });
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

// GET /api/admin/results?course_id=X&exam_type=Y
export async function getResults(req, res, next) {
  try {
    const { course_id, exam_type } = req.query;

    const conditions = [];
    if (course_id) conditions.push(eq(results.course_id, Number(course_id)));
    if (exam_type) conditions.push(eq(results.exam_type, exam_type));

    const rows = await db
      .select({
        result_id: results.result_id,
        exam_type: results.exam_type,
        marks_obtained: results.marks_obtained,
        max_marks: results.max_marks,
        course_name: courses.course_name,
        first_name: students.first_name,
        last_name: students.last_name,
        student_id: results.student_id,
      })
      .from(results)
      .innerJoin(courses, eq(results.course_id, courses.course_id))
      .innerJoin(students, eq(results.student_id, students.student_id))
      .where(conditions.length ? and(...conditions) : undefined);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/results/:id
export async function updateResult(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { marks_obtained, max_marks, exam_type } = req.body;

    const updateData = {};
    if (marks_obtained !== undefined) updateData.marks_obtained = Number(marks_obtained);
    if (max_marks !== undefined) updateData.max_marks = Number(max_marks);
    if (exam_type) updateData.exam_type = exam_type;

    const [updated] = await db
      .update(results)
      .set(updateData)
      .where(eq(results.result_id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Result record not found." });

    res.json(updated);
  } catch (err) {
    next(err);
  }
}
