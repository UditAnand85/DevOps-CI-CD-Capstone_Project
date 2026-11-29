DELETE FROM timetables;

DO $$ BEGIN
  ALTER TABLE timetables ADD CONSTRAINT timetable_weekdays_only
    CHECK (day_of_week NOT IN ('Saturday', 'Sunday'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE timetables ADD CONSTRAINT timetable_one_hour_allowed_periods
    CHECK (
      start_time IN (TIME '09:00', TIME '10:00', TIME '11:00', TIME '13:30', TIME '14:30')
      AND end_time = start_time + INTERVAL '1 hour'
      AND end_time <= TIME '16:00'
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS timetable_one_slot_per_course ON timetables(course_id);

CREATE OR REPLACE FUNCTION enforce_timetable_no_clash() RETURNS trigger AS $$
DECLARE
  new_semester integer;
BEGIN
  SELECT semester_id INTO new_semester FROM courses WHERE course_id = NEW.course_id;
  IF new_semester IS NULL THEN
    RAISE EXCEPTION 'A timetable entry must reference an existing course';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM timetables existing_slot
    JOIN courses existing_course ON existing_course.course_id = existing_slot.course_id
    WHERE existing_slot.timetable_id <> COALESCE(NEW.timetable_id, 0)
      AND existing_slot.day_of_week = NEW.day_of_week
      AND existing_slot.start_time < NEW.end_time
      AND existing_slot.end_time > NEW.start_time
      AND (
        existing_course.semester_id = new_semester
        OR EXISTS (
          SELECT 1
          FROM course_teachers existing_teacher
          JOIN course_teachers new_teacher ON new_teacher.teacher_id = existing_teacher.teacher_id
          WHERE existing_teacher.course_id = existing_slot.course_id
            AND new_teacher.course_id = NEW.course_id
        )
      )
  ) THEN
    RAISE EXCEPTION 'Timetable clash: semester or teacher already has a class in this time slot';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS timetable_no_clash ON timetables;
CREATE TRIGGER timetable_no_clash
  BEFORE INSERT OR UPDATE ON timetables
  FOR EACH ROW EXECUTE FUNCTION enforce_timetable_no_clash();

CREATE OR REPLACE FUNCTION enforce_course_teacher_no_clash() RETURNS trigger AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM timetables new_slot
    JOIN timetables existing_slot
      ON existing_slot.day_of_week = new_slot.day_of_week
      AND existing_slot.start_time < new_slot.end_time
      AND existing_slot.end_time > new_slot.start_time
    JOIN course_teachers existing_teacher
      ON existing_teacher.course_id = existing_slot.course_id
      AND existing_teacher.teacher_id = NEW.teacher_id
    WHERE new_slot.course_id = NEW.course_id
      AND existing_slot.course_id <> NEW.course_id
  ) THEN
    RAISE EXCEPTION 'Teacher timetable clash: teacher already has a class in this time slot';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS course_teacher_no_clash ON course_teachers;
CREATE TRIGGER course_teacher_no_clash
  AFTER INSERT OR UPDATE ON course_teachers
  FOR EACH ROW EXECUTE FUNCTION enforce_course_teacher_no_clash();

CREATE OR REPLACE FUNCTION enforce_course_semester_no_clash() RETURNS trigger AS $$
BEGIN
  IF NEW.semester_id IS DISTINCT FROM OLD.semester_id AND EXISTS (
    SELECT 1
    FROM timetables new_slot
    JOIN timetables existing_slot
      ON existing_slot.day_of_week = new_slot.day_of_week
      AND existing_slot.start_time < new_slot.end_time
      AND existing_slot.end_time > new_slot.start_time
    JOIN courses existing_course ON existing_course.course_id = existing_slot.course_id
    WHERE new_slot.course_id = NEW.course_id
      AND existing_slot.course_id <> NEW.course_id
      AND existing_course.semester_id = NEW.semester_id
  ) THEN
    RAISE EXCEPTION 'Semester timetable clash: another class already uses this time slot';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS course_semester_no_clash ON courses;
CREATE TRIGGER course_semester_no_clash
  BEFORE UPDATE OF semester_id ON courses
  FOR EACH ROW EXECUTE FUNCTION enforce_course_semester_no_clash();
