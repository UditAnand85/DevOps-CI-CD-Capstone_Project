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
import { admins } from "./schema.js";

// ─── CONFIGURE YOUR ADMINS HERE ──────────────────────────────────────────────
const adminsSeedData = [
  { username: "superadmin", password: "Admin@1234" },
  { username: "teacher1",   password: "Teacher@5678" },
];
// ─────────────────────────────────────────────────────────────────────────────

async function seed() {
  console.log("🌱  Starting seed...");

  for (const admin of adminsSeedData) {
    const password_hash = await bcrypt.hash(admin.password, 12);

    await db
      .insert(admins)
      .values({ username: admin.username, password_hash })
      .onConflictDoNothing(); // skip if username already exists

    console.log(`   ✔ Admin created / already exists: ${admin.username}`);
  }

  console.log("✅  Seed completed.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
