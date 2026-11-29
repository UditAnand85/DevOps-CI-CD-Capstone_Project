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
  boolean,
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────
export const attendanceStatusEnum = pgEnum("attendance_status", [
  "present",
  "absent",
  "late",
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

export const courseCategoryEnum = pgEnum("course_category", ["major", "minor"]);

// ─── Tables ──────────────────────────────────────────────────────────────────

export const teachers = pgTable("teachers", {
  teacher_id: serial("teacher_id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  email: varchar("email", { length: 255 }).unique(),
  password_hash: text("password_hash").notNull(),
  full_name: varchar("full_name", { length: 200 }),
});
export const semesters = pgTable("semesters", {
  semester_id: integer("semester_id").primaryKey(),
  semester_name: varchar("semester_name", { length: 50 }).notNull().unique(),
});

export const students = pgTable("students", {
  student_id: serial("student_id").primaryKey(),
  first_name: varchar("first_name", { length: 100 }).notNull(),
  last_name: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  password_hash: text("password_hash").notNull(),
  current_semester: integer("current_semester").notNull().default(1).references(() => semesters.semester_id),
  must_change_password: boolean("must_change_password").notNull().default(false),
});

export const courses = pgTable("courses", {
  course_id: serial("course_id").primaryKey(),
  semester_id: integer("semester_id").notNull().references(() => semesters.semester_id),
  course_name: varchar("course_name", { length: 255 }).notNull(),
  category: courseCategoryEnum("category").notNull().default("major"),
  credits: integer("credits").notNull().default(4),
});

export const course_teachers = pgTable(
  "course_teachers",
  {
    course_id: integer("course_id").notNull().references(() => courses.course_id, { onDelete: "cascade" }),
    teacher_id: integer("teacher_id").notNull().references(() => teachers.teacher_id, { onDelete: "cascade" }),
  },
  (table) => ({ uniqueCourseTeacher: uniqueIndex("unique_course_teacher").on(table.course_id, table.teacher_id) })
);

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
}, (table) => ({ uniqueStudentCourseDate: uniqueIndex("unique_student_course_date").on(table.student_id, table.course_id, table.date) }));
