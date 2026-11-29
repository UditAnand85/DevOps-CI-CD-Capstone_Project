import * as dotenv from "dotenv";
dotenv.config();
import bcrypt from "bcryptjs";
import { eq, and } from "drizzle-orm";
import { randomBytes } from "crypto";
import { db } from "./db.js";
import { course_teachers, courses, semesters, student_courses, students, teachers, timetables } from "./schema.js";

const teacherSeedData = [
  { username: "teacher1", email: "teacher1@university.edu", password: "12345678", full_name: "Dr. Teacher One" },
  { username: "prof_smith", email: "smith@university.edu", password: "12345678", full_name: "Prof. John Smith" },
  { username: "moazzam", email: "moazzam@university.edu", password: "12345678", full_name: "Moazzam" },
  { username: "UditAnand", email: "uditanand@university.edu", password: "1234568", full_name: "Udit Anand" },
  { username: "abhishek", email: "abhishek@university.edu", password: "12345678", full_name: "Abhishek" },
];

const semesterSubjects = [
  ["Programming Fundamentals", "Discrete Mathematics", "Digital Logic", "Communication Skills", "Web Design", "Environmental Studies"],
  ["Data Structures", "Object Oriented Programming", "Computer Organization", "Linear Algebra", "Technical Writing", "Creative Computing"],
  ["Database Systems", "Algorithms", "Operating Systems", "Probability and Statistics", "Human Computer Interaction", "Business Foundations"],
  ["Computer Networks", "Software Engineering", "Theory of Computation", "Data Analytics", "Mobile App Development", "Design Thinking"],
  ["Artificial Intelligence", "Compiler Design", "Cloud Computing", "Information Security", "UI UX Design", "Entrepreneurship"],
  ["Machine Learning", "Distributed Systems", "Big Data Engineering", "Computer Vision", "Product Management", "Digital Marketing"],
  ["Deep Learning", "Internet of Things", "DevOps Engineering", "Research Methods", "Blockchain Applications", "Financial Literacy"],
  ["Capstone Project", "Advanced Data Engineering", "Applied Cybersecurity", "Advanced AI Systems", "Startup Studio", "Professional Practice"],
];

const firstNames = ["Aarav", "Aanya", "Aditya", "Ananya", "Arjun", "Diya", "Ishaan", "Kavya", "Meera", "Neel", "Riya", "Vihaan", "Zoya", "Kabir", "Myra", "Reyansh"];
const lastNames = ["Sharma", "Verma", "Patel", "Gupta", "Singh", "Mehta", "Rao", "Kapoor", "Nair", "Khan"];
const teachingDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const startTimes = ["09:00", "10:00", "11:00", "13:30", "14:30"];

function createConflictFreeSchedule(courseRecords, teacherIdsByCourse) {
  const neighbors = new Map(courseRecords.map(({ course_id }) => [course_id, new Set()]));
  for (let left = 0; left < courseRecords.length; left++) {
    for (let right = left + 1; right < courseRecords.length; right++) {
      const first = courseRecords[left];
      const second = courseRecords[right];
      const sameSemester = first.semester_id === second.semester_id;
      const firstTeachers = teacherIdsByCourse.get(first.course_id) || [];
      const secondTeachers = new Set(teacherIdsByCourse.get(second.course_id) || []);
      const sharedTeacher = firstTeachers.some((teacherId) => secondTeachers.has(teacherId));
      if (sameSemester || sharedTeacher) {
        neighbors.get(first.course_id).add(second.course_id);
        neighbors.get(second.course_id).add(first.course_id);
      }
    }
  }

  const colors = new Map();
  const availableSlots = teachingDays.length * startTimes.length;
  while (colors.size < courseRecords.length) {
    const uncolored = courseRecords.filter(({ course_id }) => !colors.has(course_id));
    uncolored.sort((a, b) => {
      const saturation = (course) => new Set([...neighbors.get(course.course_id)].map((neighbor) => colors.get(neighbor)).filter((color) => color !== undefined)).size;
      return saturation(b) - saturation(a)
        || neighbors.get(b.course_id).size - neighbors.get(a.course_id).size
        || a.course_id - b.course_id;
    });

    const course = uncolored[0];
    const usedSlots = new Set([...neighbors.get(course.course_id)].map((neighbor) => colors.get(neighbor)).filter((slot) => slot !== undefined));
    let slot = 0;
    while (slot < availableSlots && usedSlots.has(slot)) slot++;
    if (slot === availableSlots) throw new Error("Could not schedule courses without a semester or teacher clash.");
    colors.set(course.course_id, slot);
  }

  return courseRecords.map((course) => {
    const slot = colors.get(course.course_id);
    const dayIndex = Math.floor(slot / startTimes.length);
    const periodIndex = slot % startTimes.length;
    const start_time = startTimes[periodIndex];
    const [hour, minute] = start_time.split(":").map(Number);
    const end_time = String(hour + 1).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
    return { course_id: course.course_id, day_of_week: teachingDays[dayIndex], start_time, end_time, room_number: "B" + (100 + course.semester_id) + (periodIndex + 1) };
  });
}

async function upsertDemoCourse(semesterId, courseName, category, credits) {
  const [existing] = await db.select().from(courses).where(and(eq(courses.semester_id, semesterId), eq(courses.course_name, courseName))).limit(1);
  if (existing) {
    const [updated] = await db.update(courses).set({ category, credits }).where(eq(courses.course_id, existing.course_id)).returning();
    return updated;
  }
  const [created] = await db.insert(courses).values({ semester_id: semesterId, course_name: courseName, category, credits }).returning();
  return created;
}

async function seed() {
  const teacherRecords = [];
  for (const teacher of teacherSeedData) {
    const password_hash = await bcrypt.hash(teacher.password, 12);
    const [record] = await db.insert(teachers).values({ ...teacher, password_hash }).onConflictDoUpdate({
      target: teachers.username,
      set: { email: teacher.email, password_hash, full_name: teacher.full_name },
    }).returning();
    teacherRecords.push(record);
  }

  for (let number = 1; number <= 8; number++) {
    await db.insert(semesters).values({ semester_id: number, semester_name: `Semester ${number}` })
      .onConflictDoUpdate({ target: semesters.semester_id, set: { semester_name: `Semester ${number}` } });
  }

  await db.delete(timetables);
  await db.delete(course_teachers);
  const courseRecords = [];
  const teacherIdsByCourse = new Map();
  for (let semester = 1; semester <= 8; semester++) {
    const subjects = semesterSubjects[semester - 1];
    for (let index = 0; index < subjects.length; index++) {
      const category = index < 4 ? "major" : "minor";
      const credits = category === "major" ? 4 : 2;
      const course = await upsertDemoCourse(semester, subjects[index], category, credits);
      courseRecords.push(course);

      const primary = teacherRecords[(semester + index - 1) % teacherRecords.length];
      const secondary = teacherRecords[(semester + index) % teacherRecords.length];
      const assignedTeacherIds = [];
      const assignedTeachers = index === 0 ? [primary, secondary] : [primary];
      for (const teacher of new Set(assignedTeachers)) {
        await db.insert(course_teachers).values({ course_id: course.course_id, teacher_id: teacher.teacher_id }).onConflictDoNothing();
        assignedTeacherIds.push(teacher.teacher_id);
      }
      teacherIdsByCourse.set(course.course_id, assignedTeacherIds);
    }
  }

  const generatedSchedule = createConflictFreeSchedule(courseRecords, teacherIdsByCourse);
  for (const slot of generatedSchedule) await db.insert(timetables).values(slot);

  let demoStudentsAdded = 0;
  for (let semester = 1; semester <= 8; semester++) {
    for (let index = 1; index <= 10; index++) {
      const serial = String(index).padStart(2, "0");
      const first_name = firstNames[(semester * 3 + index - 1) % firstNames.length];
      const last_name = lastNames[(semester + index - 1) % lastNames.length];
      const email = `demo.s${semester}.${serial}@students.example.edu`;
      const username = `demo_s${semester}_${serial}`;
      const password_hash = await bcrypt.hash(randomBytes(18).toString("hex"), 12);
      const [created] = await db.insert(students).values({
        first_name, last_name, email, username, password_hash,
        current_semester: semester, must_change_password: true,
      }).onConflictDoNothing().returning({ student_id: students.student_id });
      if (created) demoStudentsAdded++;
    }
  }

  const allStudents = await db.select({ student_id: students.student_id, current_semester: students.current_semester }).from(students);
  const allCourses = await db.select({ course_id: courses.course_id, semester_id: courses.semester_id }).from(courses);
  const coursesBySemester = new Map();
  for (const course of allCourses) {
    const list = coursesBySemester.get(course.semester_id) || [];
    list.push(course.course_id);
    coursesBySemester.set(course.semester_id, list);
  }
  await db.delete(student_courses);
  const enrollments = allStudents.flatMap((student) => (coursesBySemester.get(student.current_semester) || []).map((course_id) => ({ student_id: student.student_id, course_id })));
  for (let offset = 0; offset < enrollments.length; offset += 500) {
    await db.insert(student_courses).values(enrollments.slice(offset, offset + 500)).onConflictDoNothing();
  }

  const summary = await db.select({ count: students.student_id }).from(students);
  console.log(JSON.stringify({
    semesters: 8,
    demoCourses: courseRecords.length,
    teacherAssignments: [...teacherIdsByCourse.values()].reduce((total, ids) => total + ids.length, 0),
    demoStudentsAdded,
    totalStudents: summary.length,
    enrollments: enrollments.length,
    timetableEntries: generatedSchedule.length,
  }, null, 2));
  process.exit(0);
}

seed().catch((err) => { console.error("Seed failed:", err); process.exit(1); });
