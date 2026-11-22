import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import fs from "fs";
import csvParser from "csv-parser";
import ExcelJS from "exceljs";
import { db } from "../../db/db.js";
import { students } from "../../db/schema.js";

// GET /api/admin/students
export async function getAllStudents(req, res, next) {
  try {
    const rows = await db
      .select({
        student_id: students.student_id,
        first_name: students.first_name,
        last_name: students.last_name,
        email: students.email,
        username: students.username,
        current_semester: students.current_semester,
      })
      .from(students);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/students
export async function createStudent(req, res, next) {
  try {
    const { first_name, last_name, email, username, password, current_semester } =
      req.body;

    if (!first_name || !last_name || !email || !username || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }

    const password_hash = await bcrypt.hash(password, 12);

    const [newStudent] = await db
      .insert(students)
      .values({ first_name, last_name, email, username, password_hash, current_semester: current_semester ?? 1 })
      .returning();

    const { password_hash: _, ...studentData } = newStudent;
    res.status(201).json(studentData);
  } catch (err) {
    // Unique constraint violation
    if (err.code === "23505") {
      return res.status(409).json({ error: "Email or username already exists." });
    }
    next(err);
  }
}

// POST /api/admin/students/import — CSV or Excel
export async function importStudents(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const filePath = req.file.path;
    const ext = req.file.originalname.split(".").pop().toLowerCase();
    let rows = [];

    if (ext === "csv") {
      rows = await new Promise((resolve, reject) => {
        const data = [];
        fs.createReadStream(filePath)
          .pipe(csvParser())
          .on("data", (row) => data.push(row))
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
        row.eachCell((cell, colNum) => {
          obj[headers[colNum - 1]] = cell.value;
        });
        rows.push(obj);
      });
    }

    fs.unlinkSync(filePath); // clean up uploaded file

    const inserted = [];
    const errors = [];

    for (const row of rows) {
      const { first_name, last_name, email, username, password, current_semester } = row;
      if (!first_name || !last_name || !email || !username || !password) {
        errors.push({ row, reason: "Missing required fields." });
        continue;
      }
      try {
        const password_hash = await bcrypt.hash(String(password), 12);
        const [s] = await db
          .insert(students)
          .values({ first_name, last_name, email, username, password_hash, current_semester: Number(current_semester) || 1 })
          .returning();
        inserted.push(s.student_id);
      } catch (e) {
        errors.push({ row, reason: e.message });
      }
    }

    res.status(201).json({ inserted: inserted.length, errors });
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/students/:id
export async function updateStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { first_name, last_name, email, username, current_semester, password } =
      req.body;

    const updateData = {};
    if (first_name) updateData.first_name = first_name;
    if (last_name) updateData.last_name = last_name;
    if (email) updateData.email = email;
    if (username) updateData.username = username;
    if (current_semester) updateData.current_semester = Number(current_semester);
    if (password) updateData.password_hash = await bcrypt.hash(password, 12);

    const [updated] = await db
      .update(students)
      .set(updateData)
      .where(eq(students.student_id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Student not found." });

    const { password_hash: _, ...studentData } = updated;
    res.json(studentData);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Email or username already exists." });
    }
    next(err);
  }
}

// DELETE /api/admin/students/:id
export async function deleteStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [deleted] = await db
      .delete(students)
      .where(eq(students.student_id, id))
      .returning();

    if (!deleted) return res.status(404).json({ error: "Student not found." });

    res.json({ message: "Student deleted successfully." });
  } catch (err) {
    next(err);
  }
}
