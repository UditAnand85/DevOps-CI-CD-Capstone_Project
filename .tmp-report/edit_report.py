from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import shutil

from docx import Document
from docx.shared import Inches
from lxml import etree

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".tmp-report" / "report-draft.docx"
SOURCE = Path(r"C:\Users\Udit Anand\Downloads\final report devops capstone (1) (1).docx")
IMG_ARCH = ROOT / ".tmp-report" / "architecture.png"
IMG_STUDENT = ROOT / ".tmp-report" / "student_workflow.png"
IMG_TEACHER = ROOT / ".tmp-report" / "teacher_workflow.png"
ERD = ROOT / "DATABASE_ERD.png"

doc = Document(WORK)

def replace_paragraph(paragraph, text):
    """Replace only text nodes, leaving drawing/image nodes and run properties intact."""
    nodes = paragraph._p.xpath("./w:r/w:t | ./w:hyperlink//w:t")
    if nodes:
        nodes[0].text = text
        nodes[0].set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
        for node in nodes[1:]:
            node.text = ""
    elif text:
        paragraph.add_run(text)

def set_p(index, text):
    replace_paragraph(doc.paragraphs[index], text)

def set_cell(table_index, row_index, col_index, text):
    cell = doc.tables[table_index].cell(row_index, col_index)
    for i, paragraph in enumerate(cell.paragraphs):
        replace_paragraph(paragraph, text if i == 0 else "")

# Cover, certificate, declaration and abstract.
paragraphs = {
0: "Capstone Project Report",
1: "DevOps and Automation Lab",
2: "Project: Student Management System",
25: 'This is to certify that the Capstone Project entitled “Student Management System with Timetable and Attendance” submitted by the students listed on the title page in partial fulfillment of the requirements for the award of the degree of Bachelor of Technology in Computer Science and Engineering is an authentic record of project work carried out under guidance and supervision.',
26: "The project provides teacher and student workflows for student access, semester-based course organization, weekly timetables, and attendance. Its delivery setup includes Docker and Docker Compose, Kubernetes manifests, Ansible deployment automation, and a GitHub Actions workflow for frontend checks, backend syntax validation, deployment configuration syntax, and container image builds.",
35: 'We declare that the capstone project work entitled “Student Management System with Timetable and Attendance” submitted to the Department of Computer Science and Engineering, School of Engineering and Technology, K.R. Mangalam University, Gurugram, is a record of project work carried out by the team listed on the title page.',
36: "The report describes the implementation present in the project repository. Screenshots retained from the supplied report template are not evidence of this project and must be replaced before final submission. The technical claims in this report are limited to the code, deployment files, and checks available in the repository.",
40: "We thank K.R. Mangalam University and the School of Engineering and Technology for providing the academic environment and resources for this capstone project.",
41: "We are grateful to our course instructors and project guide for their feedback on the design and implementation of the Student Management System and its DevOps deployment setup.",
42: "We also acknowledge the maintainers of the open-source tools used by the project, including React, Express, PostgreSQL, Drizzle ORM, Docker, Kubernetes, Ansible, and GitHub Actions.",
46: "Student information is often spread across separate spreadsheets and manual processes, making it difficult for students and teachers to find current course, timetable, and attendance information. This project addresses that problem with a role-based web application backed by a relational database.",
47: "The Student Management System provides teacher-managed student access, semester and course organization, course assignments, weekly timetables, and attendance recording. Students can activate an account when their email is already present in the students table, then view their courses, timetable, and attendance. Teachers can manage students and academic records through protected pages.",
48: "The frontend uses React 19 and Vite, with an Nginx container serving the built application and proxying API requests to a Node.js 22 and Express backend. PostgreSQL stores the normalized academic data through Drizzle ORM. The DevOps setup includes Dockerfiles, Docker Compose, Kubernetes deployments and services, Ansible automation, and GitHub Actions checks. The database remains external to the example Compose and Kubernetes workloads. Local lint, production build, and backend syntax checks pass; Docker image builds and a live cluster deployment require a working Docker/Kubernetes environment and are not claimed as locally verified here.",
53: "List of Figures",
55: "Figure 4.1: Student Management System Application and Deployment Architecture",
56: "Figure 4.2: Relational Database Entity Relationship Diagram",
57: "Figure 4.3: Student Account Activation and Self-Service Workflow",
58: "Figure 4.4: Teacher Student and Course Management Workflow",
59: "Figure 6.1: Student Login and Account Activation (replace retained template screenshot)",
60: "Figure 6.2: Student Course List (replace retained template screenshot)",
61: "Figure 6.3: Student Weekly Timetable (replace retained template screenshot)",
62: "Figure 6.4: Student Attendance History (replace retained template screenshot); Figure 6.5: Teacher Dashboard (replace retained template screenshot)",
63: "Figure 6.6: Teacher Student Roster (replace retained template screenshot)",
64: "Figure 6.7: Teacher Spreadsheet Import (replace retained template screenshot)",
65: "Figure 6.8: Semester and Course Management (replace retained template screenshot)",
66: "Figure 6.9: Teacher Timetable (replace retained template screenshot)",
67: "Figure 6.10: Attendance Marking (replace retained template screenshot)",
68: "Figure 7.1: Docker Compose Workloads (replace retained template screenshot)",
69: "Figure 7.2: GitHub Actions Workflow (replace retained template screenshot)",
70: "Figure 7.3: Kubernetes Deployments and Services (replace retained template screenshot)",
71: "Figure 7.4: Ansible Deployment Output (replace retained template screenshot)",
74: "List of Tables",
76: "Table 3.1: Deployment Environment Requirements and Declared Resources",
77: "Table 3.2: Application and DevOps Toolchain",
78: "Table 3.3: Student and Teacher Capabilities",
79: "Table 5.1: Implemented DevOps Components",
80: "Table 7.1: GitHub Actions Workflow Checks",
81: "Table 7.2: Deployment Target Comparison",
82: "Table 8.1: Validation Cases and Evidence Status",
83: "Table 9.1: Implementation Coverage and Current Boundaries",
85: "List of Abbreviations",
89: "Chapter 1 - Introduction",
91: "Introduction to the Project",
93: "The Student Management System is a web application for students and teachers. It focuses on student access, course and semester organization, timetable viewing, and attendance. A teacher manages student records and academic assignments; students use their account to view academic information relevant to them.",
95: "Background and Overview",
97: "Student records, course assignments, and attendance are commonly maintained in disconnected tools. That separation can lead to inconsistent semester information, repeated data entry, and difficulty finding a student's current timetable or attendance history. This project brings these tasks into one application with a PostgreSQL data model and role-protected APIs.",
99: "Motivation Behind the Project",
101: "The project applies full-stack development and DevOps practices to a familiar academic workflow. It combines a normalized relational schema with a browser-based interface, containerized application services, automated code checks, and deployment manifests that can be reused across compatible environments.",
103: "Problem Statement",
105: "Students need a reliable way to view their courses, weekly timetable, and attendance. Teachers need tools to provision student access, organize courses and teacher assignments, update semester placement, and record class attendance. The system must keep these records connected and restrict protected operations to the appropriate role.",
107: "Proposed Solution",
109: "The project implements a role-based academic information system with the following capabilities:",
110: "Student access: teachers create student records individually or import CSV/XLSX rosters; enrolled students activate an account using their email and set a password.",
112: "Academic structure: eight semesters, semester-specific courses, and many-to-many course-to-teacher assignments.",
113: "Student course enrollment: course links are stored in a junction table and synchronized when a student's semester is created or changed.",
114: "Timetable: weekday course periods are stored against courses, with database rules preventing semester and teacher schedule clashes.",
115: "Attendance: teachers record present, absent, or late for each student and course date; students can view their attendance history.",
117: "Objectives of the Project",
119: "Provide secure student and teacher sign-in with role-specific access.",
120: "Allow teachers to add students and import student rosters from CSV or Excel files.",
121: "Organize eight semesters, semester courses, teacher assignments, and student enrollments in a relational schema.",
122: "Let students view their courses, weekly timetable, and attendance, and let teachers view their teaching schedule and record attendance.",
123: "Package and validate the application with Docker, GitHub Actions, Kubernetes manifests, and Ansible deployment automation.",
125: "Scope of the Project",
127: "The scope includes student and teacher authentication, student roster management, semester and course management, course-teacher assignments, student enrollment, timetable generation and viewing, attendance marking and viewing, PostgreSQL migrations and demo seeding, and containerized deployment configuration. The application has no separate administrator role, grading module, marks, or average-score feature.",
129: "Limitations of the Project",
131: "The sample deployment expects PostgreSQL to be provisioned separately and the schema migrations to be applied. Docker image construction and live Kubernetes deployment depend on local engine and cluster availability. The current CI workflow builds images without publishing them or deploying them to a cluster; the repository does not include Terraform, Helm, HPA, Jenkins, or a metrics stack.",
133: "Organization of the Report",
135: "The report introduces the application, reviews the problem domain, records requirements and design, describes the technology stack, explains the application and DevOps implementation, summarizes available validation evidence, and closes with limitations and future work.",
137: "Chapter 2 - Literature Review and Existing System",
139: "Introduction",
141: "This chapter considers common approaches to student information management and the role of relational databases and web applications in connecting academic records.",
143: "Overview of Student Information Systems",
145: "A student information system typically organizes people, academic terms, courses, class schedules, and attendance. The key design challenge for a small institutional portal is keeping these records consistent while giving students and teachers access to the functions required by their role.",
147: "Study of Existing Systems",
149: "Manual registers and spreadsheets can be sufficient for small groups but require repeated updates when students move between semesters or when teachers and courses change. A web application can centralize these relationships and provide role-protected views from a shared database.",
151: "Limitations of Existing Approaches",
153: "Disconnected records: a semester change may not update course enrollment consistently.",
154: "Manual attendance: paper or separate spreadsheets make class history harder to retrieve.",
155: "Unclear access boundaries: student and teacher actions should be protected by role-aware authentication.",
156: "Deployment differences: local setup can fail when runtime, configuration, or service assumptions differ between machines.",
158: "Need for the Proposed System",
160: "A unified application can link student, semester, course, teacher, timetable, and attendance records. Container and deployment definitions help document how the frontend and backend are built and run, while external database configuration keeps deployment secrets out of the source code.",
162: "Research and Technology Review",
164: "Relational modeling is suitable for academic records because entities such as students, semesters, courses, and teachers have explicit relationships. Junction tables represent many-to-many enrollment and teaching assignments, while foreign keys and unique constraints help preserve consistency.",
166: "Container images package runtime dependencies, Compose coordinates local services, Kubernetes describes replicated workloads and service routing, Ansible automates deployment actions, and GitHub Actions runs repeatable checks when code changes. These tools are used here as separate, repository-defined parts of the delivery workflow.",
167: "Chapter 3 - Requirement Analysis",
169: "Introduction",
171: "This chapter records the implemented application requirements and the environment assumptions visible in the project configuration. Hardware values are not inferred where the repository does not specify them.",
173: "Functional Requirements",
175: "FR-1 Authentication: students and teachers can sign in through role-specific endpoints; protected routes verify JWT credentials and role.",
176: "FR-2 Student access: teachers can create student records and import CSV/XLSX rosters; first-time activation checks the email against the students table.",
177: "FR-3 Semester and course management: teachers can view and manage semester courses and teacher assignments.",
178: "FR-4 Enrollment: student-course links are synchronized with the student's semester when teacher workflows create or update a student.",
179: "FR-5 Timetable: students and teachers can view course schedules; teacher schedule data includes course, semester, day, time, and room.",
180: "FR-6 Attendance: teachers can select enrolled students for a course and record a status for a class date; students can view their records.",
181: "FR-7 Academic scope: the application focuses on courses, schedules, and attendance; it does not provide grades or marks.",
182: "FR-8 Import: roster uploads accept CSV or Excel files through a size-limited upload route.",
184: "Non-Functional Requirements",
186: "NFR-1 Deployability: Dockerfiles and Compose describe repeatable frontend and backend container builds.",
187: "NFR-2 Health: the backend exposes /health, which is used by the container and Kubernetes health probes.",
188: "NFR-3 Security: passwords are hashed, JWTs protect authenticated APIs, secrets are supplied through environment variables or Kubernetes Secrets, and Express security middleware is configured.",
189: "NFR-4 Data integrity: foreign keys, unique enrollment links, timetable constraints, and attendance uniqueness constraints protect key relationships.",
191: "Hardware Requirements",
193: "The repository does not prescribe a developer workstation specification. Kubernetes CPU and memory requests and limits are documented in Table 3.1; the PostgreSQL service must be provisioned separately.",
195: "Software Requirements",
199: "User Roles and Permissions",
203: "Feasibility Study",
205: "Technical feasibility: the application uses established JavaScript, PostgreSQL, Docker, Kubernetes, Ansible, and GitHub Actions tooling.",
206: "Economic feasibility: the application and deployment configuration use open-source frameworks; a PostgreSQL service and compatible compute environment are still required to run the system.",
207: "Operational feasibility: Docker Compose supports local frontend/backend startup when Docker is available, while the Kubernetes manifests and Ansible playbook target a configured cluster.",
208: "The database remains external in the example deployment and must be reachable from the backend.",
210: "Chapter 4 - Proposed System and System Design",
212: "Proposed System Overview",
214: "The system is a browser-based client, a Node.js and Express API, and a PostgreSQL database. Nginx serves the built frontend and proxies API requests to the backend. Student and teacher requests are authenticated and authorized by role-specific middleware.",
216: "System Architecture",
218: "The frontend is built with Vite and served by Nginx on port 80. Nginx proxies /api requests to the backend service on port 3000. The backend uses Drizzle ORM with PostgreSQL and reads DATABASE_URL and JWT_SECRET from runtime configuration. In Kubernetes, the frontend service is exposed as a LoadBalancer and the backend is reached through an internal ClusterIP service. PostgreSQL is external to the supplied workloads.",
220: "Application and DevOps Architecture",
222: "Figure 4.1 shows the application request path and the separate build and deployment steps represented in the repository.",
224: "Figure 4.1: Student Management System Application and Deployment Architecture",
226: "Use Case Diagram and Actor Interactions",
229: "Student: activate an enrolled account, sign in, view course enrollment, view the weekly timetable, and view attendance.",
230: "Teacher: sign in, create or import students, manage student semesters and courses, view teaching schedules, and record attendance. There is no administrator role in the application.",
232: "Data Flow Diagram",
234: "Level 0: Student or Teacher browser -> Nginx frontend -> Express API -> PostgreSQL database.",
235: "Level 1: authenticate request -> check JWT and role -> read or update academic records -> return JSON response to the frontend.",
236: "Teacher attendance flow: choose course and date -> fetch enrolled students -> submit statuses -> store attendance records subject to the unique student/course/date constraint.",
238: "Entity Relationship Diagram",
240: "The PostgreSQL schema contains teachers, semesters, students, courses, course_teachers, student_courses, timetables, and attendance. The diagram below is based on the Drizzle schema and migrations.",
244: "Student and Teacher Workflows",
253: "Chapter 5 - Technologies and Tools Used",
255: "Frontend Technologies (React and Vite)",
257: "The frontend uses React 19, React Router, and Vite. Components provide the student and teacher views, while Axios sends API requests through the same-origin Nginx proxy.",
259: "The production build is served as static content by Nginx; the frontend image does not run a Node server in production.",
261: "Backend Technologies (Node.js and Express)",
262: "The backend is an Express REST API running on Node.js 22. Route modules separate authentication, student functions, and teacher functions.",
266: "JWT authentication middleware verifies identity and role before protected student or teacher controllers run. Bcryptjs hashes passwords; Drizzle ORM issues database queries.",
268: "Database Technologies (PostgreSQL and Drizzle ORM)",
270: "PostgreSQL stores the application records. Drizzle ORM defines table mappings and query access; SQL migrations create semester, course, teacher assignment, timetable, and attendance constraints. Demo seed data includes eight semesters, six courses per semester, five teacher records, and up to ten demo students per semester.",
272: "Version Control and Repository Workflow",
274: "Git tracks application code, database migrations, container definitions, CI configuration, and deployment manifests. GitHub Actions runs on pushes to the configured branches and on pull requests targeting main.",
275: "The repository also includes deployment guidance in DEPLOYMENT.md.",
277: "Containerization (Docker and Docker Compose)",
279: "The backend Dockerfile installs production dependencies and runs Node.js as a non-root user. The frontend Dockerfile builds the Vite application with Node.js and serves the output using Nginx. Docker Compose starts both application containers and waits for the backend health check; PostgreSQL is configured separately.",
281: "Continuous Integration (GitHub Actions)",
285: "The CI workflow installs dependencies, runs frontend lint and build, checks backend JavaScript syntax, installs Ansible and required collections, runs Ansible syntax validation, and builds both Docker images without publishing them.",
286: "The workflow does not deploy to a Kubernetes cluster or push images to a registry.",
289: "Container Orchestration (Kubernetes)",
291: "The Kubernetes manifests define two backend replicas and two frontend replicas, a backend ClusterIP service, and a frontend LoadBalancer service. Readiness and liveness probes use the backend /health endpoint or frontend root path. Resource requests and limits are declared for both workloads.",
293: "Infrastructure Provisioning",
296: "The repository does not include Terraform or cloud-provider resource provisioning. Kubernetes manifests describe application workloads and services, while the cluster and external PostgreSQL database must be provided separately.",
298: "Configuration Management and Deployment (Ansible)",
300: "The Ansible playbook builds the frontend and backend images, checks that DATABASE_URL and a sufficiently long JWT_SECRET are set, creates the student-management namespace and app secret, and applies the Kubernetes manifests. Image publishing is optional through environment configuration; registry authentication and cluster image access must be prepared by the operator.",
302: "Health Checks and Runtime Security",
304: "The backend exposes /health for health checks. Express is configured with Helmet, an origin allowlist, request rate limiting, and proxy trust settings for deployment behind Nginx. Passwords are hashed and API routes are protected by JWT authentication and role checks.",
306: "Secrets and Application Configuration",
308: "DATABASE_URL and JWT_SECRET are not committed as runtime values. Compose reads them from the environment file; Kubernetes reads them from the app-secrets Secret. The Ansible task that applies the secret suppresses secret values from task output.",
310: "DevSecOps Scope",
312: "The repository contains application security middleware and secret-handling practices, but it does not currently define a SonarQube, Trivy, or other vulnerability-scanning job. Those scans should not be treated as completed pipeline stages.",
314: "Deployment Boundaries",
316: "Jenkins, Terraform, Helm, Argo CD, progressive delivery, autoscaling, Prometheus, and Grafana are not configured in this repository. The current deployment approach uses GitHub Actions for checks and image builds, and Ansible to apply Kubernetes resources.",
318: "Chapter 6 - Application Development and Implementation",
320: "Introduction",
322: "This chapter describes the implemented student and teacher application. The supplied document's existing screenshots are preserved unchanged as requested; they still show the previous Quick Bite project and must be replaced with Student Management System screenshots before final submission.",
324: "Student Account Access",
326: "Teachers provision students individually or through a CSV/XLSX import. The student record includes name, email, username, password hash, semester, and first-login password-change state. First-time account activation checks the entered email against the students table; an unknown address receives an enrollment error.",
328: "Figure 6.1: Student Login and Email-Based Account Activation (replace retained template screenshot)",
330: "Student Academic Views",
332: "After signing in, a student can view the courses associated with the student's semester, the weekly timetable, and attendance history. Student routes require a valid student JWT.",
335: "Figure 6.2: Student Course List and Weekly Timetable (replace retained template screenshot)",
337: "Teacher Student Management",
339: "Teacher tools support student creation, roster import, update, deletion, semester changes, and viewing course enrollments. Course enrollment rows are synchronized when a student's semester is created or changed.",
342: "Figure 6.3: Teacher Student Roster and Spreadsheet Import (replace retained template screenshot)",
344: "Courses and Teacher Assignments",
346: "The schema includes eight semesters and semester-specific courses. Each course has a major or minor category and a credit value. Courses and teachers are linked through course_teachers, allowing a course to have multiple teachers and a teacher to teach multiple courses.",
349: "Figure 6.4: Semester Courses and Teacher Assignments (replace retained template screenshot)",
351: "Weekly Timetable",
354: "Figure 6.5: Student Weekly Timetable (replace retained template screenshot)",
356: "Teacher Timetable and Course Views",
358: "Teachers can view courses assigned to them and the corresponding semester, weekday, time, and room. The timetable uses weekday periods and leaves Saturday and Sunday without scheduled classes.",
361: "Figure 6.6: Teacher Timetable by Course and Semester (replace retained template screenshot)",
363: "Figure 6.7: Timetable Weekly Calendar View (replace retained template screenshot)",
365: "Chapter 7 - DevOps Implementation",
367: "Introduction to DevOps Implementation",
369: "The DevOps configuration packages the frontend and backend for repeatable builds and defines deployment resources separately from the application code. GitHub Actions provides automated checks and image builds; Kubernetes and Ansible provide a cluster deployment path.",
371: "Docker Images",
373: "The backend image uses Node.js 22 Alpine, installs production dependencies, creates an uploads directory, runs as a non-root user, and includes a /health container check. The frontend image uses a Node.js build stage and an Nginx runtime stage. The CI workflow builds both images, but image size or vulnerability results are not asserted in this report.",
375: "Figure 7.1: Docker Images and Container Runtime (replace retained template screenshot)",
377: "Docker Compose and Health Checks",
381: "Docker Compose builds the backend and frontend images, exposes the frontend on the configurable WEB_PORT (default 8080), and waits for backend health before starting the frontend.",
382: "PostgreSQL is external; DATABASE_URL, JWT_SECRET, CORS_ORIGIN, and proxy configuration are supplied through environment variables.",
386: "Figure 7.2: Docker Compose Services and Health Status (replace retained template screenshot)",
388: "GitHub Actions CI Workflow",
390: "The CI workflow runs frontend lint and production build, backend syntax validation, Ansible syntax validation, and backend/frontend container image builds. Pull requests targeting main run the workflow. The CI workflow does not publish images or execute a cluster deployment.",
392: "Figure 7.3: GitHub Actions CI Workflow Run (replace retained template screenshot)",
395: "Figure 7.4: Docker Build Results (replace retained template screenshot)",
397: "Kubernetes Deployment",
399: "The namespace and application manifest define two frontend and two backend replicas, internal backend service discovery, a frontend LoadBalancer, health probes, resource requests and limits, and references to a Kubernetes Secret for the database URL and JWT key. PostgreSQL remains outside the manifests.",
401: "Figure 7.5: Kubernetes Deployments and Services (replace retained template screenshot)",
404: "Figure 7.6: Application Health Probes (replace retained template screenshot)",
406: "Ansible Deployment Automation",
408: "The Ansible playbook builds images locally, verifies required secrets, creates the namespace and secret, then applies the templated Kubernetes workload. Remote image push is available when configured; cluster access, registry credentials, Docker, Ansible collections, and Python client dependencies are prerequisites.",
410: "Figure 7.7: Ansible Deployment Configuration (replace retained template screenshot)",
413: "Figure 7.8: Ansible Deployment Run (replace retained template screenshot)",
415: "Chapter 8 - Testing and Validation",
417: "Testing Strategy",
419: "Validation combines frontend linting and production compilation, backend JavaScript syntax checks, Ansible playbook syntax checks, and Docker image builds in CI. Database integration, browser end-to-end, load, and live cluster tests require configured services and are not represented as completed tests here.",
421: "Available Validation Evidence",
423: "The local checks completed during report preparation: frontend lint exited successfully with warnings, frontend production build succeeded, backend source JavaScript syntax checks succeeded, and git diff --check reported no whitespace errors. Docker and Ansible were unavailable locally, so their syntax or image-build results must come from CI or a machine with those tools installed.",
425: "Figure 8.1: Current Project Validation Evidence (replace retained template screenshot)",
427: "Validation Case Matrix",
432: "Chapter 9 - Results and Discussion",
434: "Evaluation Results",
436: "Application structure: React/Vite frontend, Express API, and PostgreSQL schema are represented in the source repository.",
437: "Academic records: the database schema defines eight semesters, semester courses, course-teacher assignments, student-course enrollment, timetables, and attendance.",
438: "Deployment: Docker Compose, Kubernetes manifests, and Ansible playbook are present; PostgreSQL is external to the sample workloads.",
439: "CI: the GitHub Actions workflow defines lint, build, syntax, Ansible validation, and container-build jobs; it does not deploy or publish images.",
440: "Verification boundary: local frontend and backend checks passed; Docker image builds, Ansible syntax, database connectivity, and cluster rollout require external verification.",
442: "Implementation Coverage and Current Boundaries",
448: "Chapter 10 - Conclusion and Future Scope",
450: "Conclusion",
452: "The project brings student access, course organization, timetable viewing, and attendance management into a role-based web application backed by a relational schema. Docker, Compose, Kubernetes, Ansible, and GitHub Actions provide a documented route from source changes to container builds and cluster deployment. The report distinguishes configuration present in the repository from deployment checks that require a Docker engine, external database, or Kubernetes cluster.",
454: "Key Achievements",
456: "Created a normalized data model for students, teachers, semesters, courses, teacher assignments, student enrollments, timetables, and attendance.",
457: "Implemented teacher-managed student creation and CSV/Excel roster import, with email-based first-time account activation.",
458: "Implemented student and teacher course and timetable views, plus teacher attendance marking and student attendance viewing.",
459: "Added Dockerfiles, Compose configuration, Kubernetes workloads, Ansible deployment automation, and a GitHub Actions workflow.",
460: "Configured database constraints for enrollment uniqueness, timetable periods and clashes, and attendance uniqueness.",
462: "Learning Outcomes",
464: "The project demonstrates relational database modeling, role-protected REST APIs, frontend/backend containerization, automated CI checks, Kubernetes service and deployment configuration, external secret management, and Ansible-based deployment automation.",
466: "Future Enhancements",
468: "Run and document end-to-end image builds, database migrations, and application smoke tests on a working Docker environment.",
469: "Add automated browser and API integration tests and publish versioned images to a configured container registry.",
470: "Deploy to a test Kubernetes cluster and validate rollout, service access, database connectivity, and recovery behavior; consider autoscaling and observability as later additions.",
472: "References and Appendices",
474: "Project References",
476: "Project source: backend/src/db/schema.js and backend/src/db/migrations/0001_remove_admins.sql through 0009_attendance_unique_per_course_date.sql.",
477: "Project source: backend/src/controllers, backend/src/routes, and backend/src/services for API and academic workflows.",
478: "Project source: Dockerfiles, docker-compose.yml, frontend/nginx.conf, and DEPLOYMENT.md.",
479: "Project source: .github/workflows/ci.yml, k8s/, and ansible/.",
480: "Project source: backend/src/db/seed.js for demo semester, course, teacher, student, and timetable data.",
482: "Appendix A - Core API Endpoints",
487: "POST /api/auth/student/login and POST /api/auth/teacher/login",
488: "Role-specific login endpoints for student and teacher accounts.",
490: "POST /api/auth/student/check-enrollment",
491: "Checks whether the supplied email belongs to a student record.",
492: "POST /api/auth/student/activate",
495: "GET /api/student/courses, GET /api/student/timetable, GET /api/student/attendance",
496: "Student academic views; each route requires student authentication.",
498: "GET /api/teacher/students, POST /api/teacher/students, POST /api/teacher/students/import",
501: "Teacher routes also cover courses, enrollments, timetables, and attendance under /api/teacher.",
502: "Teacher routes require teacher authentication and role authorization.",
505: "Appendix B - DevOps Automation Artifacts",
509: "GitHub Actions workflow:",
510: "Docker and Docker Compose:",
511: "Kubernetes manifests:",
512: "Ansible deployment:",
513: "PostgreSQL schema and seed:",
514: "Deployment documentation:",
515: "Local validation:",
516: ".github/workflows/ci.yml (lint, build, syntax, Ansible validation, and image builds).",
517: "backend/Dockerfile, frontend/Dockerfile, docker-compose.yml, and frontend/nginx.conf.",
518: "k8s/namespace.yaml, k8s/app.yaml, and k8s/app.yaml.j2.",
519: "ansible/deploy.yml and ansible/requirements.yml.",
520: "backend/src/db/migrations/ and backend/src/db/seed.js; see DEPLOYMENT.md for setup requirements.",
}

for index, text in paragraphs.items():
    set_p(index, text)

# Update actual report headings while retaining their paragraph styles.
headings = {
143: "Overview of Student Information Systems",
147: "Study of Existing Systems",
199: "Student and Teacher Roles",
226: "Use Case Diagram and Actor Interactions",
232: "Data Flow Diagram",
238: "Entity Relationship Diagram",
244: "Student and Teacher Workflows",
302: "Health Checks and Runtime Security",
306: "Secrets and Application Configuration",
310: "DevSecOps Scope",
314: "Deployment Boundaries",
324: "Student Account Access",
330: "Student Academic Views",
337: "Teacher Student Management",
344: "Courses and Teacher Assignments",
351: "Weekly Timetable",
356: "Teacher Timetable and Course Views",
371: "Docker Images",
377: "Docker Compose and Health Checks",
388: "GitHub Actions CI Workflow",
397: "Kubernetes Deployment",
406: "Ansible Deployment Automation",
421: "Available Validation Evidence",
427: "Validation Case Matrix",
434: "Evaluation Results",
442: "Implementation Coverage and Current Boundaries",
474: "Project References",
482: "Appendix A - Core API Endpoints",
505: "Appendix B - DevOps Automation Artifacts",
}
for index, text in headings.items():
    set_p(index, text)

# Keep every embedded screenshot in place and change only its explanatory caption.
figure_captions = {
328: "Figure 6.1: Student Login and Email-Based Account Activation (retained template screenshot; replace before submission)",
335: "Figure 6.2: Student Course List and Weekly Timetable (retained template screenshot; replace before submission)",
342: "Figure 6.3: Teacher Student Roster and Spreadsheet Import (retained template screenshot; replace before submission)",
349: "Figure 6.4: Semester Courses and Teacher Assignments (retained template screenshot; replace before submission)",
354: "Figure 6.5: Student Weekly Timetable (retained template screenshot; replace before submission)",
361: "Figure 6.6: Teacher Timetable by Course and Semester (retained template screenshot; replace before submission)",
363: "Figure 6.7: Timetable Weekly Calendar View (retained template screenshot; replace before submission)",
375: "Figure 7.1: Docker Images and Container Runtime (retained template screenshot; replace before submission)",
386: "Figure 7.2: Docker Compose Services and Health Status (retained template screenshot; replace before submission)",
392: "Figure 7.3: GitHub Actions CI Workflow Run (retained template screenshot; replace before submission)",
395: "Figure 7.4: Docker Build Results (retained template screenshot; replace before submission)",
401: "Figure 7.5: Kubernetes Deployments and Services (retained template screenshot; replace before submission)",
404: "Figure 7.6: Application Health Probes (retained template screenshot; replace before submission)",
410: "Figure 7.7: Ansible Deployment Configuration (retained template screenshot; replace before submission)",
413: "Figure 7.8: Ansible Deployment Run (retained template screenshot; replace before submission)",
425: "Figure 8.1: Current Project Validation Evidence (retained template screenshot; replace before submission)",
}
for index, text in figure_captions.items():
    set_p(index, text)

# Replace only non-screenshot diagrams embedded in the source template.
# Screenshots in the following media parts remain byte-for-byte unchanged.
temp_doc = WORK.with_suffix(".rewritten.docx")
doc.save(temp_doc)
replacements = {
    "word/media/image4.png": IMG_ARCH,
    "word/media/image5.png": IMG_STUDENT,
    "word/media/image6.png": IMG_TEACHER,
}
with ZipFile(temp_doc, "r") as zin, ZipFile(WORK, "w", ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = replacements[item.filename].read_bytes() if item.filename in replacements else zin.read(item.filename)
        zout.writestr(item, data)
temp_doc.unlink()

# Add the current database ERD in the ERD section without altering retained screenshots.
doc = Document(WORK)
erd_paragraph = doc.paragraphs[242]
erd_paragraph.add_run().add_picture(str(ERD), width=Inches(6.3))

# Replace table content while retaining its existing table styling.
tables = {
    0: [
        ["Abbreviation", "Expansion", "Use in this project"],
        ["API", "Application Programming Interface", "Frontend/backend communication"],
        ["CI", "Continuous Integration", "Automated source checks"],
        ["CI/CD", "Continuous Integration / Continuous Delivery", "Build and deployment workflow"],
        ["DB", "Database", "PostgreSQL records"],
        ["ERD", "Entity Relationship Diagram", "Relational schema design"],
        ["FK", "Foreign Key", "Database relationships"],
        ["JWT", "JSON Web Token", "Authenticated API requests"],
        ["ORM", "Object Relational Mapper", "Drizzle database access"],
        ["PK", "Primary Key", "Unique row identifier"],
        ["RBAC", "Role-Based Access Control", "Student and teacher route protection"],
        ["REST", "Representational State Transfer", "HTTP API style"],
        ["SQL", "Structured Query Language", "PostgreSQL queries and migrations"],
        ["UQ", "Unique Constraint", "Prevents duplicate records or links"],
        ["YAML", "YAML Ain't Markup Language", "Kubernetes and CI configuration"],
    ],
    1: [
        ["Environment", "CPU", "Memory", "Storage"],
        ["Developer workstation", "Not specified by repository", "Not specified by repository", "Project source and dependencies"],
        ["Kubernetes workloads", "Backend request 100m; limit 500m", "Backend 128-512 MiB; frontend 64-256 MiB", "Database provisioned externally"],
    ],
    2: [
        ["Layer", "Technology", "Configured version / note"],
        ["Frontend", "React, Vite, React Router", "React 19; Vite 8 dependency range"],
        ["Backend", "Node.js, Express", "Node.js 22 container; Express 4"],
        ["Database", "PostgreSQL, Drizzle ORM", "External PostgreSQL connection via DATABASE_URL"],
        ["Containers", "Docker, Docker Compose, Nginx", "Node 22 Alpine; Nginx 1.27 Alpine"],
        ["CI", "GitHub Actions", "Node.js 22 setup; Ansible syntax and image build jobs"],
        ["Deployment", "Kubernetes, Ansible", "Manifest-based; external database"],
    ],
    3: [
        ["Role", "Authentication", "Main capabilities", "Access boundary"],
        ["Student", "Student sign-in and JWT", "View courses, timetable, attendance; activate enrolled account", "Student routes only"],
        ["Teacher", "Teacher sign-in and JWT", "Manage students, courses, semesters, timetables, and attendance", "Teacher routes only"],
        ["Administrator", "Not present", "No separate Admin role or section", "Not applicable"],
    ],
    4: [
        ["Area", "Case", "Expected result", "Evidence in this report"],
        ["Authentication", "Valid and invalid sign-in", "Role-specific access or authentication error", "Implemented endpoints; automated API run not recorded"],
        ["Student activation", "Email exists or not in students", "Allow password setup or show not-enrolled error", "Implemented flow; integration test not recorded"],
        ["Timetable", "Read student or teacher schedule", "Return schedule for authorized account", "Implemented route; database-backed test not recorded"],
        ["Attendance", "Save a course/date status", "Persist one status per student/course/date", "Unique index in migration; runtime test not recorded"],
    ],
    5: [
        ["Check", "Configuration", "Validation status", "Notes"],
        ["Backend health", "GET /health; container and Kubernetes probes", "Configured; live service not run", "Returns JSON status"],
    ],
    6: [
        ["Component", "Repository implementation", "Status", "Boundary"],
        ["Application", "Student/teacher academic portal", "Implemented", "No marks or Admin module"],
        ["Database", "PostgreSQL schema and migrations", "Implemented", "External database required"],
        ["Git and CI", "GitHub Actions checks and builds", "Configured", "No image publish or deploy job"],
        ["Docker", "Frontend/backend Dockerfiles and Compose", "Configured", "Local engine not available for verification"],
        ["Kubernetes", "Deployments, Services, probes, resources", "Configured", "Cluster rollout not verified"],
        ["Ansible", "Build images and apply Kubernetes resources", "Configured", "Requires Docker, Python clients, and kubeconfig"],
        ["Security", "JWT, bcrypt, Helmet, rate limit, secret refs", "Implemented/configured", "No vulnerability scan workflow"],
        ["Enrollment", "Semester course synchronization", "Implemented", "Maintained in junction table"],
        ["Timetable", "Weekday slots and clash constraints", "Implemented", "One slot per course"],
        ["Attendance", "Status records with uniqueness constraint", "Implemented", "One status per student/course/date"],
        ["Observability", "Health endpoint and standard logs", "Basic support", "No Prometheus/Grafana stack"],
        ["Testing", "Lint/build/syntax and CI image builds", "Partially verified", "Integration and cluster tests remain"],
    ],
    7: [
        ["Current implementation", "Not included", "Verification status", "Next evidence"],
        ["Docker, Compose, Kubernetes, Ansible, GitHub Actions", "Jenkins, Terraform, Helm, HPA, Prometheus, Grafana, Argo", "Frontend lint/build and backend syntax passed locally", "CI image builds and a real cluster deployment"],
    ],
}
for table_index, rows in tables.items():
    for row_index, row in enumerate(rows):
        for col_index, text in enumerate(row):
            set_cell(table_index, row_index, col_index, text)

# Ask Word to refresh TOC and other fields when the document is next opened.
settings = doc.settings.element
ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
update = settings.find(f"{{{ns}}}updateFields")
if update is None:
    update = etree.SubElement(settings, f"{{{ns}}}updateFields")
update.set(f"{{{ns}}}val", "true")
doc.save(WORK)

# Refresh text embedded in DrawingML text boxes (for example, the template's
# architecture and data model graphics), which python-docx does not expose as
# ordinary paragraphs. The two copies of several blocks are Word compatibility
# fallbacks and receive matching labels.
textbox_text = {
    2: "/health", 3: "/health", 4: "/health", 5: "/health",
    6: "Enrollment email check", 7: "Enrollment email check",
    8: "Student account activation", 9: "Student account activation",
    10: "Not enrolled yet", 11: "Not enrolled yet",
}
architecture_labels = [
    "Developer", "│", "▼GitHub Repository (push/PR)", "",
    "├──Frontend Lint and Production Build", "├──Backend JavaScript Syntax Check",
    "├──Ansible Syntax Check", "└──Frontend and Backend Image Builds",
    "│", "▼Operator Runs Ansible", "",
    "├──Build Frontend and Backend Images", "├──Create Namespace and Secret",
    "└──Apply Kubernetes Workloads", "│", "▼Kubernetes Cluster",
    "├──2 Frontend Replicas (Nginx)", "├──2 Backend Replicas (Express)",
    "└──External PostgreSQL Database", "│", "▼Students and Teachers",
    "Browser Access to Academic Services",
]
for start in (12, 36):
    textbox_text.update({start + offset: value for offset, value in enumerate(architecture_labels)})
entity_labels = ["STUDENTS", "STUDENTS", "SEMESTERS", "SEMESTERS", "COURSES", "COURSES",
                 "STUDENT_COURSES", "STUDENT_COURSES", "COURSE_TEACHERS", "COURSE_TEACHERS",
                 "ATTENDANCE", "ATTENDANCE"]
textbox_text.update({60 + offset: value for offset, value in enumerate(entity_labels)})
textbox_text.update({72: "#2563EB", 73: "#2563EB",
                     74: "https://github.com/UditAnand85/DevOps-CI-CD-Capstone_Project",
                     75: "https://github.com/UditAnand85/DevOps-CI-CD-Capstone_Project",
                     76: ".github/workflows/ci.yml", 77: ".github/workflows/ci.yml",
                     78: "ansible/deploy.yml", 79: "ansible/deploy.yml",
                     80: "/health", 81: "/health",
                     82: "POST /api/auth/student/activate", 83: "POST /api/auth/student/activate",
                     84: "student-management-backend", 85: "student-management-backend",
                     86: "external-postgresql", 87: "external-postgresql",
                     88: "student-management-frontend", 89: "student-management-frontend",
                     90: "student-management-net", 91: "student-management-net",
                     92: "POST /api/auth/student/login", 93: "POST /api/auth/student/login",
                     94: "GET /api/student/courses", 95: "GET /api/student/courses",
                     96: "GET /api/student/timetable", 97: "GET /api/student/timetable",
                     98: "POST /api/teacher/attendance", 99: "POST /api/teacher/attendance",
                     100: "POST /api/auth/student/check-enrollment", 101: "POST /api/auth/student/check-enrollment",
                     102: "GET /health", 103: "GET /health",
                     104: "GET /api/student/attendance", 105: "GET /api/student/attendance",
                     106: "backend/src/db/migrations/", 107: "backend/src/db/migrations/",
                     108: "ansible/deploy.yml", 109: "ansible/deploy.yml",
                     110: ".github/workflows/ci.yml", 111: ".github/workflows/ci.yml",
                     112: "docker-compose.yml", 113: "docker-compose.yml",
                     114: "k8s/app.yaml", 115: "k8s/app.yaml",
                     116: "backend/src/db/seed.js", 117: "backend/src/db/seed.js",
                     118: "ansible/", 119: "ansible/",
                     120: "DEPLOYMENT.md", 121: "DEPLOYMENT.md"})
with ZipFile(WORK, "r") as zin:
    parts = {item.filename: zin.read(item.filename) for item in zin.infolist()}
root = etree.fromstring(parts["word/document.xml"])
nsmap = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
boxes = root.xpath(".//w:txbxContent//w:p", namespaces=nsmap)
for index, value in textbox_text.items():
    if index >= len(boxes):
        raise ValueError(f"Missing textbox paragraph {index}; found {len(boxes)}")
    nodes = boxes[index].xpath(".//w:t", namespaces=nsmap)
    if nodes:
        nodes[0].text = value
        for node in nodes[1:]:
            node.text = ""
toc_lines = [
    "Preliminary Pages",
    "Chapter 1 - Introduction",
    "1.1 Project Overview | 1.2 Background | 1.3 Motivation",
    "1.4 Problem Statement | 1.5 Proposed Solution | 1.6 Objectives",
    "1.7 Scope | 1.8 Limitations | 1.9 Report Organization",
    "Chapter 2 - Literature Review and Existing System",
    "2.1 Introduction | 2.2 Student Information Systems | 2.3 Existing Approaches",
    "2.4 Limitations | 2.5 Need | 2.6 Relational Data Modeling",
    "Chapter 3 - Requirement Analysis",
    "3.1 Introduction | 3.2 Functional Requirements | 3.3 Non-Functional Requirements",
    "3.4 Environment | 3.5 Software | 3.6 Roles | 3.7 Feasibility",
    "Chapter 4 - Proposed System and System Design",
    "4.1 System Overview | 4.2 Architecture | 4.3 Use Cases | 4.4 Data Flow",
    "4.5 Entity Relationships | 4.6 Student and Teacher Workflows",
    "Chapter 5 - Technologies and Tools Used",
    "5.1 Frontend | 5.2 Backend | 5.3 Database | 5.4 Git | 5.5 Docker",
    "5.6 GitHub Actions | 5.7 Kubernetes | 5.8 Ansible | 5.9 Security",
    "Chapter 6 - Application Development and Implementation",
    "6.1 Student Account Access | 6.2 Student Academic Views",
    "6.3 Teacher Student Management | 6.4 Courses and Teacher Assignments",
    "6.5 Weekly Timetable | 6.6 Teacher Timetable and Attendance",
    "Chapter 7 - DevOps Implementation",
    "7.1 Docker Images | 7.2 Compose | 7.3 GitHub Actions",
    "7.4 Kubernetes | 7.5 Ansible | 7.6 Runtime Security",
    "Chapter 8 - Testing and Validation",
    "8.1 Validation Strategy | 8.2 Available Evidence | 8.3 Validation Cases",
    "Chapter 9 - Results and Discussion",
    "9.1 Evaluation Results | 9.2 Implementation Coverage and Boundaries",
    "Chapter 10 - Conclusion and Future Scope",
    "10.1 Conclusion | 10.2 Achievements | 10.3 Learning | 10.4 Future Work",
    "References and Appendices",
]
sdts = root.xpath(".//w:sdt", namespaces=nsmap)
if sdts:
    toc_paragraphs = sdts[0].xpath(".//w:sdtContent//w:p", namespaces=nsmap)
    for index, value in enumerate(toc_lines):
        if index >= len(toc_paragraphs):
            break
        nodes = toc_paragraphs[index].xpath(".//w:t", namespaces=nsmap)
        if nodes:
            nodes[0].text = value
            for node in nodes[1:]:
                node.text = ""
parts["word/document.xml"] = etree.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)
# Keep the existing hyperlink structure and point the project repository link
# at this repository instead of the template's Quick Bite repository.
rels_name = "word/_rels/document.xml.rels"
rels = etree.fromstring(parts[rels_name])
for rel in rels:
    if "Quick-Bite" in rel.get("Target", ""):
        rel.set("Target", "https://github.com/UditAnand85/DevOps-CI-CD-Capstone_Project")
parts[rels_name] = etree.tostring(rels, xml_declaration=True, encoding="UTF-8", standalone=True)
with ZipFile(WORK, "w", ZIP_DEFLATED) as zout:
    for name, data in parts.items():
        zout.writestr(name, data)

print(f"Updated staged report: {WORK}")
