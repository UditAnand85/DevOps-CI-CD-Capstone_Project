CREATE TABLE IF NOT EXISTS semesters (
  semester_id integer PRIMARY KEY CHECK (semester_id BETWEEN 1 AND 8),
  semester_name varchar(50) NOT NULL UNIQUE
);

INSERT INTO semesters (semester_id, semester_name)
SELECT n, 'Semester ' || n FROM generate_series(1, 8) AS n
ON CONFLICT (semester_id) DO UPDATE SET semester_name = EXCLUDED.semester_name;

DO $$ BEGIN
  CREATE TYPE course_category AS ENUM ('major', 'minor');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE courses ADD COLUMN IF NOT EXISTS semester_id integer;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS category course_category NOT NULL DEFAULT 'major';
UPDATE courses SET semester_id = 1 WHERE semester_id IS NULL;
ALTER TABLE courses ALTER COLUMN semester_id SET NOT NULL;

DO $$ BEGIN
  ALTER TABLE courses ADD CONSTRAINT courses_semester_id_fkey
    FOREIGN KEY (semester_id) REFERENCES semesters(semester_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

UPDATE students SET current_semester = 1
WHERE current_semester < 1 OR current_semester > 8;
ALTER TABLE students ALTER COLUMN current_semester SET DEFAULT 1;

DO $$ BEGIN
  ALTER TABLE students ADD CONSTRAINT students_current_semester_fkey
    FOREIGN KEY (current_semester) REFERENCES semesters(semester_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS course_teachers (
  course_id integer NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  teacher_id integer NOT NULL REFERENCES teachers(teacher_id) ON DELETE CASCADE,
  CONSTRAINT unique_course_teacher UNIQUE (course_id, teacher_id)
);
