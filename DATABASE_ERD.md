# Database ER diagram

This diagram reflects the current Drizzle schema in `backend/src/db/schema.js` and the database migrations. `PK` marks a primary key, `FK` a foreign key, and `UQ` a unique field or key.

```mermaid
erDiagram
    SEMESTERS ||--o{ STUDENTS : "current semester"
    SEMESTERS ||--o{ COURSES : "contains"
    STUDENTS ||--o{ STUDENT_COURSES : enrolls
    COURSES ||--o{ STUDENT_COURSES : "has enrolled students"
    COURSES ||--o{ COURSE_TEACHERS : "assigned through"
    TEACHERS ||--o{ COURSE_TEACHERS : "assigned through"
    COURSES ||--o{ TIMETABLES : scheduled
    STUDENTS ||--o{ ATTENDANCE : receives
    COURSES ||--o{ ATTENDANCE : recorded_for

    SEMESTERS {
        int semester_id PK
        varchar semester_name UQ
    }

    STUDENTS {
        int student_id PK
        varchar first_name
        varchar last_name
        varchar email UQ
        varchar username UQ
        text password_hash
        int current_semester FK
        boolean must_change_password
    }

    TEACHERS {
        int teacher_id PK
        varchar username UQ
        varchar email UQ
        text password_hash
        varchar full_name
    }

    COURSES {
        int course_id PK
        int semester_id FK
        varchar course_name
        course_category category
        int credits
    }

    STUDENT_COURSES {
        int student_id FK
        int course_id FK
    }

    COURSE_TEACHERS {
        int course_id FK
        int teacher_id FK
    }

    TIMETABLES {
        int timetable_id PK
        int course_id FK
        day_of_week day_of_week
        time start_time
        time end_time
        varchar room_number
    }

    ATTENDANCE {
        int attendance_id PK
        int student_id FK
        int course_id FK
        date date
        attendance_status status
    }
```

## Relationship notes

- A semester contains multiple courses. Each course belongs to one semester.
- A student has one current semester. Enrollment in courses is represented separately by `student_courses`; the schema does not itself automatically enroll students when their semester changes.
- Students and courses have a many-to-many relationship through `student_courses`.
- Teachers and courses have a many-to-many relationship through `course_teachers`.
- The two junction tables use composite unique indexes (`student_id`, `course_id`) and (`course_id`, `teacher_id`) to prevent duplicate links; they do not declare a primary key.
- Timetable rows are attached to courses. The current schema allows at most one timetable row per course, with weekday and allowed-period constraints enforced by the migration.
- Attendance records belong to one student and one course. A unique constraint allows at most one attendance record per student, course, and date.
- Course categories are `major` or `minor`; attendance statuses are `present`, `absent`, or `late`; timetable days use the `day_of_week` enum, with weekends prohibited by a database constraint.

