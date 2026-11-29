import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import fs from "fs";
import csvParser from "csv-parser";
import ExcelJS from "exceljs";
import { randomBytes } from "crypto";
import { db } from "../../db/db.js";
import { students } from "../../db/schema.js";
import { syncStudentCourses } from "../../services/semesterEnrollment.js";

// GET /api/teacher/students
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
        must_change_password: students.must_change_password,
      })
      .from(students);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/teacher/students
export async function createStudent(req, res, next) {
  try {
    const { first_name, last_name, email, username, current_semester } =
      req.body;

    if (!first_name || !last_name || !email || !username) {
      return res.status(400).json({ error: "First name, last name, email, and username are required." });
    }

    const temporary_password = randomBytes(9).toString("base64url");
    const password_hash = await bcrypt.hash(temporary_password, 12);

    const semester = Number(current_semester) || 1;
    if (!Number.isInteger(semester) || semester < 1 || semester > 8) return res.status(400).json({ error: "Semester must be from 1 to 8." });
    const newStudent = await db.transaction(async (tx) => {
      const [created] = await tx.insert(students).values({
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email: email.trim().toLowerCase(),
        username: username.trim(),
        password_hash,
        current_semester: semester,
        must_change_password: true,
      })
      .returning();
      await syncStudentCourses(tx, created.student_id, semester);
      return created;
    });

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

// POST /api/teacher/students/import — CSV or Excel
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

    let inserted = 0;
    const errors = [];

    for (const row of rows) {
      const { first_name, last_name, email, username, current_semester } = row;
      if (!first_name || !last_name || !email || !username) {
        errors.push({ row, reason: "First name, last name, email, and username are required." });
        continue;
      }
      try {
        const temporary_password = randomBytes(9).toString("base64url");
        const password_hash = await bcrypt.hash(temporary_password, 12);
        const semester = Number(current_semester) || 1;
        if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
          errors.push({ row, reason: "Semester must be from 1 to 8." });
          continue;
        }
        await db.transaction(async (tx) => {
          const [created] = await tx.insert(students).values({
            first_name: String(first_name).trim(),
            last_name: String(last_name).trim(),
            email: String(email).trim().toLowerCase(),
            username: String(username).trim(),
            password_hash,
            current_semester: semester,
            must_change_password: true,
          })
          .returning({ student_id: students.student_id });
          await syncStudentCourses(tx, created.student_id, semester);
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

// PUT /api/teacher/students/:id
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
    if (current_semester !== undefined) updateData.current_semester = Number(current_semester);
    if (updateData.current_semester !== undefined && (!Number.isInteger(updateData.current_semester) || updateData.current_semester < 1 || updateData.current_semester > 8)) {
      return res.status(400).json({ error: "Semester must be from 1 to 8." });
    }
    if (password) updateData.password_hash = await bcrypt.hash(password, 12);
    if (password) updateData.must_change_password = true;

    const updated = await db.transaction(async (tx) => {
      const [changed] = await tx.update(students)
        .set(updateData)
        .where(eq(students.student_id, id))
        .returning();
      if (changed && current_semester !== undefined) {
        await syncStudentCourses(tx, changed.student_id, Number(current_semester));
      }
      return changed;
    });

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

// DELETE /api/teacher/students/:id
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
