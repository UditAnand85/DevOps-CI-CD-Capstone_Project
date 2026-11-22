/**
 * seed.js — Run this script once to create initial admin accounts.
 *
 * Usage:
 *   node src/db/seed.js
 *
 * You can add as many admin objects to the `adminsToSeed` array as you like
 * before running.
 */

import * as dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import { db } from "./db.js";
import { admins, teachers } from "./schema.js";

// ─── CONFIGURE YOUR ADMINS HERE ──────────────────────────────────────────────
const adminsSeedData = [
  { username: "UditAnand", email: "uditanand@admin.com", password: "12345678" },
  { username: "admin",      email: "admin@university.edu", password: "12345678" },
  { username: "abhishek",   email: "abhishek@admin.com", password: "12345678" },
  { username: "moazzam",    email: "moazzam@admin.com", password: "12345678" },
];

// ─── CONFIGURE YOUR TEACHERS HERE ────────────────────────────────────────────
const teachersSeedData = [
  { username: "teacher1",   email: "teacher1@admin.com",  password: "12345678", full_name: "Dr. Teacher One" },
  { username: "prof_smith", email: "smith@university.edu", password: "12345678",  full_name: "Prof. John Smith" },
  { username: "moazzam",    email: "moazzam@admin.com", password: "12345678", full_name: "Moazzam" },
  { username: "UditAnand",  email: "uditanand@admin.com", password: "1234568", full_name: "Udit Anand" },
  { username: "abhishek",   email: "abhishek@admin.com", password: "12345678", full_name: "Abhishek" },
];
// ─────────────────────────────────────────────────────────────────────────────

async function seed() {
  console.log("🌱  Starting seed...");

  for (const admin of adminsSeedData) {
    const password_hash = await bcrypt.hash(admin.password, 12);

    await db
      .insert(admins)
      .values({
        username: admin.username,
        email: admin.email || null,
        password_hash,
      })
      .onConflictDoUpdate({
        target: admins.username,
        set:    { email: admin.email || null, password_hash },
      });

    console.log(`   ✔ Admin upserted: ${admin.username} (${admin.email || "no email"})`);
  }

  for (const teacher of teachersSeedData) {
    const password_hash = await bcrypt.hash(teacher.password, 12);

    await db
      .insert(teachers)
      .values({
        username: teacher.username,
        email: teacher.email || null,
        password_hash,
        full_name: teacher.full_name,
      })
      .onConflictDoUpdate({
        target: teachers.username,
        set:    { email: teacher.email || null, password_hash, full_name: teacher.full_name },
      });

    console.log(`   ✔ Teacher upserted: ${teacher.username} (${teacher.email || "no email"})`);
  }

  console.log("✅  Seed completed.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
