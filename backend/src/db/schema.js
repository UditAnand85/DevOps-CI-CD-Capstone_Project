import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  date,
  time,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────
export const attendanceStatusEnum = pgEnum("attendance_status", [
  "present",
  "absent",
  "late",
]);

export const examTypeEnum = pgEnum("exam_type", [
  "mid_term",
  "final",
  "assignment",
  "quiz",
  "lab",
]);

export const dayOfWeekEnum = pgEnum("day_of_week", [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

// ─── Tables ──────────────────────────────────────────────────────────────────

export const admins = pgTable("admins", {
  admin_id: serial("admin_id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  email: varchar("email", { length: 255 }).unique(),
  password_hash: text("password_hash").notNull(),
});

export const teachers = pgTable("teachers", {
  teacher_id: serial("teacher_id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  email: varchar("email", { length: 255 }).unique(),
  password_hash: text("password_hash").notNull(),
  full_name: varchar("full_name", { length: 200 }),
});

export const students = pgTable("students", {
  student_id: serial("student_id").primaryKey(),
  first_name: varchar("first_name", { length: 100 }).notNull(),
  last_name: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  password_hash: text("password_hash").notNull(),
  current_semester: integer("current_semester").notNull().default(1),
});

export const courses = pgTable("courses", {
  course_id: serial("course_id").primaryKey(),
  course_name: varchar("course_name", { length: 255 }).notNull(),
  credits: integer("credits").notNull().default(3),
});

export const student_courses = pgTable(
  "student_courses",
  {
    student_id: integer("student_id")
      .notNull()
      .references(() => students.student_id, { onDelete: "cascade" }),
    course_id: integer("course_id")
      .notNull()
      .references(() => courses.course_id, { onDelete: "cascade" }),
  },
  (table) => ({
    uniqueEnrollment: uniqueIndex("unique_enrollment").on(
      table.student_id,
      table.course_id
    ),
  })
);

export const timetables = pgTable("timetables", {
  timetable_id: serial("timetable_id").primaryKey(),
  semester: integer("semester").notNull(),
  course_id: integer("course_id")
    .notNull()
    .references(() => courses.course_id, { onDelete: "cascade" }),
  day_of_week: dayOfWeekEnum("day_of_week").notNull(),
  start_time: time("start_time").notNull(),
  end_time: time("end_time").notNull(),
  room_number: varchar("room_number", { length: 50 }),
});

export const attendance = pgTable("attendance", {
  attendance_id: serial("attendance_id").primaryKey(),
  student_id: integer("student_id")
    .notNull()
    .references(() => students.student_id, { onDelete: "cascade" }),
  course_id: integer("course_id")
    .notNull()
    .references(() => courses.course_id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  status: attendanceStatusEnum("status").notNull(),
});

export const results = pgTable("results", {
  result_id: serial("result_id").primaryKey(),
  student_id: integer("student_id")
    .notNull()
    .references(() => students.student_id, { onDelete: "cascade" }),
  course_id: integer("course_id")
    .notNull()
    .references(() => courses.course_id, { onDelete: "cascade" }),
  exam_type: examTypeEnum("exam_type").notNull(),
  marks_obtained: integer("marks_obtained").notNull(),
  max_marks: integer("max_marks").notNull(),
});
