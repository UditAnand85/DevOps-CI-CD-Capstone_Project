Add-Type -AssemblyName System.Drawing

$outputPath = Join-Path (Get-Location) 'DATABASE_ERD.png'
$bitmap = New-Object System.Drawing.Bitmap 2000, 1500
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$graphics.Clear([System.Drawing.Color]::FromArgb(246, 248, 252))

$fontTitle = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Bold)
$fontSub = New-Object System.Drawing.Font('Segoe UI', 12)
$fontHeader = New-Object System.Drawing.Font('Segoe UI', 15, [System.Drawing.FontStyle]::Bold)
$fontBody = New-Object System.Drawing.Font('Consolas', 11)
$fontNote = New-Object System.Drawing.Font('Segoe UI', 10)
$ink = [System.Drawing.Color]::FromArgb(31, 41, 55)
$muted = [System.Drawing.Color]::FromArgb(91, 104, 122)
$blue = [System.Drawing.Color]::FromArgb(37, 99, 235)
$linePen = New-Object System.Drawing.Pen($blue, 3)
$linePen.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor
$boxPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(211, 220, 233), 2)
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$headerBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(225, 236, 255))
$titleBrush = New-Object System.Drawing.SolidBrush($ink)
$mutedBrush = New-Object System.Drawing.SolidBrush($muted)
$bodyBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(44, 55, 72))

$graphics.DrawString('Student Management System | Database ER Diagram', $fontTitle, $titleBrush, 70, 35)
$graphics.DrawString('Current schema: semesters, students, teachers, courses, enrollment, timetable and attendance', $fontSub, $mutedBrush, 74, 85)

function Draw-Entity([string]$Name, [string[]]$Fields, [int]$X, [int]$Y, [int]$Width) {
    $rowHeight = 27
    $height = 48 + ($Fields.Count * $rowHeight) + 12
    $rect = New-Object System.Drawing.Rectangle($X, $Y, $Width, $height)
    $graphics.FillRectangle($whiteBrush, $rect)
    $graphics.DrawRectangle($boxPen, $rect)
    $headerRect = New-Object System.Drawing.Rectangle($X, $Y, $Width, 44)
    $graphics.FillRectangle($headerBrush, $headerRect)
    $graphics.DrawString($Name, $fontHeader, $titleBrush, $X + 16, $Y + 9)
    for ($i = 0; $i -lt $Fields.Count; $i++) {
        $graphics.DrawString($Fields[$i], $fontBody, $bodyBrush, $X + 16, $Y + 52 + ($i * $rowHeight))
    }
    return $height
}

function Draw-Arrow([int]$X1, [int]$Y1, [int]$X2, [int]$Y2) {
    $graphics.DrawLine($linePen, $X1, $Y1, $X2, $Y2)
}

# Relationship connectors are drawn first so entity cards sit above them.
Draw-Arrow 510 260 700 260 # semester -> courses
Draw-Arrow 310 360 310 430 # semester -> students
Draw-Arrow 1220 325 1370 325 # courses -> timetable
Draw-Arrow 1220 360 1370 830 # courses -> attendance
Draw-Arrow 600 570 700 650 # students -> student_courses
Draw-Arrow 940 450 940 610 # courses -> student_courses
Draw-Arrow 950 450 950 900 # courses -> course_teachers
Draw-Arrow 600 1010 700 970 # teachers -> course_teachers
Draw-Arrow 600 650 1370 850 # students -> attendance

$h = Draw-Entity 'SEMESTERS' @('PK  semester_id : integer', 'UQ  semester_name : varchar(50)') 70 180 440
$h = Draw-Entity 'STUDENTS' @('PK  student_id : serial', '    first_name, last_name : varchar(100)', 'UQ  email : varchar(255)', 'UQ  username : varchar(100)', '    password_hash : text', 'FK  current_semester : integer -> semesters', '    must_change_password : boolean') 70 430 530
$h = Draw-Entity 'TEACHERS' @('PK  teacher_id : serial', 'UQ  username : varchar(100)', 'UQ  email : varchar(255), nullable', '    password_hash : text', '    full_name : varchar(200), nullable') 70 900 530
$h = Draw-Entity 'COURSES' @('PK  course_id : serial', 'FK  semester_id : integer', '    course_name : varchar(255)', '    category : major | minor', '    credits : integer') 700 180 520
$h = Draw-Entity 'STUDENT_COURSES' @('FK  student_id -> students', 'FK  course_id -> courses', 'UQ  (student_id, course_id)') 700 610 520
$h = Draw-Entity 'COURSE_TEACHERS' @('FK  course_id -> courses', 'FK  teacher_id -> teachers', 'UQ  (course_id, teacher_id)') 700 900 520
$h = Draw-Entity 'TIMETABLES' @('PK  timetable_id : serial', 'FK  course_id : integer (unique)', '    day_of_week : enum', '    start_time, end_time : time', '    room_number : varchar(50), nullable') 1370 180 550
$h = Draw-Entity 'ATTENDANCE' @('PK  attendance_id : serial', 'FK  student_id -> students', 'FK  course_id -> courses', '    date : date', '    status : present | absent | late', 'UQ  (student_id, course_id, date)') 1370 720 550

$graphics.DrawString('Relationships:', $fontHeader, $titleBrush, 74, 1270)
$graphics.DrawString('Semester 1-to-many Students and Courses | Students many-to-many Courses via STUDENT_COURSES', $fontNote, $mutedBrush, 220, 1275)
$graphics.DrawString('Teachers many-to-many Courses via COURSE_TEACHERS | Timetable rows and attendance records reference Courses', $fontNote, $mutedBrush, 220, 1300)
$graphics.DrawString('Note: semester changes do not automatically create course enrollment rows; enrollment is stored separately.', $fontNote, $mutedBrush, 74, 1350)
$graphics.DrawString('PK = primary key  |  FK = foreign key  |  UQ = unique constraint/index', $fontNote, $mutedBrush, 74, 1380)

$bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose()
$bitmap.Dispose()
Write-Output "Created $outputPath"
