/**
 * generate_test_excel.js — Generates a sample .xlsx file for testing student import.
 *
 * Run from backend directory:
 *   node src/generate_test_excel.js
 */

import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const workbook = new ExcelJS.Workbook();
const sheet = workbook.addWorksheet("Students");

// Header row
sheet.columns = [
  { header: "first_name", key: "first_name", width: 15 },
  { header: "last_name", key: "last_name", width: 15 },
  { header: "email", key: "email", width: 30 },
  { header: "username", key: "username", width: 20 },
  { header: "password", key: "password", width: 18 },
  { header: "current_semester", key: "current_semester", width: 18 },
];

// Style header row
sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
sheet.getRow(1).fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF4472C4" },
};

// Data rows
const students = [
  { first_name: "Amit",   last_name: "Mishra",   email: "amit.mishra@university.com",    username: "amit_mishra",    password: "Excel@123", current_semester: 1 },
  { first_name: "Deepa",  last_name: "Menon",    email: "deepa.menon@university.com",    username: "deepa_menon",    password: "Excel@456", current_semester: 3 },
  { first_name: "Karan",  last_name: "Thakur",   email: "karan.thakur@university.com",   username: "karan_thakur",   password: "Excel@789", current_semester: 5 },
  { first_name: "Pooja",  last_name: "Deshmukh", email: "pooja.deshmukh@university.com",  username: "pooja_deshmukh", password: "Excel@012", current_semester: 2 },
  { first_name: "Suresh", last_name: "Yadav",    email: "suresh.yadav@university.com",   username: "suresh_yadav",   password: "Excel@345", current_semester: 4 },
  { first_name: "Neha",   last_name: "Chauhan",  email: "neha.chauhan@university.com",   username: "neha_chauhan",   password: "Excel@678", current_semester: 6 },
  { first_name: "Raj",    last_name: "Malhotra", email: "raj.malhotra@university.com",   username: "raj_malhotra",   password: "Excel@901", current_semester: 7 },
  { first_name: "Simran", last_name: "Kaur",     email: "simran.kaur@university.com",    username: "simran_kaur",    password: "Excel@234", current_semester: 8 },
  { first_name: "Tushar", last_name: "Agarwal",  email: "tushar.agarwal@university.com", username: "tushar_agarwal", password: "Excel@567", current_semester: 2 },
  { first_name: "Ritu",   last_name: "Saxena",   email: "ritu.saxena@university.com",    username: "ritu_saxena",    password: "Excel@890", current_semester: 4 },
];

students.forEach((s) => sheet.addRow(s));

// Add alternating row colors
sheet.eachRow((row, rowNumber) => {
  if (rowNumber > 1 && rowNumber % 2 === 0) {
    row.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFD9E2F3" },
    };
  }
});

const outputPath = path.resolve(__dirname, "..", "..", "test_data", "sample_students.xlsx");

workbook.xlsx.writeFile(outputPath).then(() => {
  console.log(`✅ Excel file generated: ${outputPath}`);
  process.exit(0);
}).catch((err) => {
  console.error("❌ Failed:", err);
  process.exit(1);
});
