CREATE UNIQUE INDEX IF NOT EXISTS unique_student_course_date
  ON attendance (student_id, course_id, date);
