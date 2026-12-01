from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

OUT = Path(__file__).parent
W, H = 1800, 984
BG = (246, 248, 252)
INK = (28, 39, 56)
MUTED = (83, 98, 117)
BLUE = (49, 102, 210)
PALE_BLUE = (225, 236, 255)
PALE_GREEN = (226, 245, 237)
PALE_ORANGE = (255, 239, 220)
WHITE = (255, 255, 255)
EDGE = (197, 210, 228)
FONT_DIR = Path(r"C:\Windows\Fonts")
F_REG = str(FONT_DIR / "arial.ttf")
F_BOLD = str(FONT_DIR / "arialbd.ttf")
F_MONO = str(FONT_DIR / "consola.ttf")

def font(size, bold=False, mono=False):
    return ImageFont.truetype(F_MONO if mono else (F_BOLD if bold else F_REG), size)

def canvas(title, subtitle):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((65, 42), title, fill=INK, font=font(38, True))
    d.text((68, 94), subtitle, fill=MUTED, font=font(19))
    return im, d

def card(d, box, title, lines, fill=WHITE, accent=BLUE, body_size=18):
    x1,y1,x2,y2=box
    d.rounded_rectangle(box, radius=18, fill=fill, outline=EDGE, width=3)
    d.rounded_rectangle((x1,y1,x2,y1+54), radius=18, fill=accent)
    d.rectangle((x1,y1+35,x2,y1+54), fill=accent)
    d.text((x1+18,y1+12), title, fill=WHITE, font=font(22,True))
    y=y1+72
    for line in lines:
        d.text((x1+20,y), line, fill=INK, font=font(body_size))
        y+=30

def arrow(d, start, end, label=None, label_xy=None):
    d.line((start,end), fill=BLUE, width=5)
    import math
    x1,y1=start; x2,y2=end
    a=math.atan2(y2-y1,x2-x1); L=17
    p1=(x2-L*math.cos(a-math.pi/6),y2-L*math.sin(a-math.pi/6))
    p2=(x2-L*math.cos(a+math.pi/6),y2-L*math.sin(a+math.pi/6))
    d.polygon((end,p1,p2),fill=BLUE)
    if label:
        x,y=label_xy or ((x1+x2)//2,(y1+y2)//2-26)
        d.rounded_rectangle((x-8,y-3,x+225,y+26),radius=8,fill=BG)
        d.text((x,y),label,fill=MUTED,font=font(15,True))

def save_architecture():
    im,d=canvas("Student Management System Architecture","Application request path and the DevOps delivery route")
    boxes=[(55,195,465,430),(500,195,900,430),(935,195,1335,430),(1370,195,1750,430)]
    card(d,boxes[0],"Users",["Students and teachers","Web browser"],PALE_ORANGE, (185,112,45))
    card(d,boxes[1],"Frontend container",["React 19 + Vite","Nginx serves UI","Nginx proxies /api to backend"],PALE_BLUE,BLUE,18)
    card(d,boxes[2],"Backend API container",["Node.js 22 + Express","JWT role checks · Drizzle ORM","Health endpoint: /health"],PALE_GREEN,(41,137,91),18)
    card(d,boxes[3],"PostgreSQL",["External database","Students · teachers · semesters","Courses · timetables · attendance"],PALE_ORANGE,(185,112,45),18)
    for i in range(3): arrow(d,(boxes[i][2]+5,310),(boxes[i+1][0]-5,310))
    card(d,(85,520,850,725),"Docker Compose",["Runs frontend and backend containers","Reads DATABASE_URL and JWT_SECRET from .env","Uses a separately provisioned PostgreSQL database"],PALE_BLUE,BLUE,18)
    card(d,(950,520,1715,725),"Kubernetes manifests",["2 frontend replicas · 2 backend replicas","Frontend LoadBalancer · backend ClusterIP","Health probes · resource requests and limits","Database URL and JWT key supplied as secrets"],PALE_GREEN,(41,137,91),18)
    card(d,(85,795,850,975),"GitHub Actions CI",["Frontend lint and production build","Backend JavaScript syntax check","Ansible syntax check · Docker image builds"],WHITE,BLUE,18)
    card(d,(950,795,1715,975),"Ansible deployment",["Builds frontend and backend images","Creates Kubernetes namespace and secret","Applies Kubernetes workload manifests"],WHITE,(185,112,45),18)
    d.text((85, 750), "CI checks and builds images; Kubernetes deployment is run separately through Ansible.", fill=MUTED, font=font(17, True))
    im.save(OUT/"architecture.png")

def save_student():
    im,d=canvas("Student workflow","Enrollment-based account activation and student self-service")
    nodes=[(90,230,440,480),(510,230,860,480),(930,230,1280,480),(1350,230,1710,480)]
    card(d,nodes[0],"Teacher provisions",["Add a student or import a", "CSV/XLSX roster"],PALE_ORANGE,(185,112,45),20)
    card(d,nodes[1],"Student checks email",["Email is checked against the", "students table"],PALE_BLUE,BLUE,20)
    card(d,nodes[2],"Activate account",["If enrolled, set and confirm a", "new password"],PALE_GREEN,(41,137,91),20)
    card(d,nodes[3],"Use the portal",["Sign in to see courses, weekly", "timetable, and attendance"],PALE_BLUE,BLUE,20)
    for i in range(3): arrow(d,(nodes[i][2]+5,355),(nodes[i+1][0]-5,355))
    card(d,(350,625,1450,850),"Access rules and data",["Students must exist in the database before first activation.","Student routes require a student JWT; profile, courses, timetable, and attendance are read from PostgreSQL.","The student does not mark attendance or manage course assignments."],WHITE,BLUE,19)
    im.save(OUT/"student_workflow.png")

def save_teacher():
    im,d=canvas("Teacher workflow","Teacher actions across student access, courses, timetables, and attendance")
    nodes=[(80,230,430,490),(520,230,870,490),(960,230,1310,490),(1400,230,1730,490)]
    card(d,nodes[0],"Teacher signs in",["Teacher authentication and", "role-protected API"],PALE_BLUE,BLUE,20)
    card(d,nodes[1],"Manage students",["Create or import roster; update", "semester; manage access"],PALE_ORANGE,(185,112,45),20)
    card(d,nodes[2],"Manage academics",["Assign courses and teachers;", "view course and timetable data"],PALE_GREEN,(41,137,91),20)
    card(d,nodes[3],"Mark attendance",["Choose course/date and record", "present, absent, or late"],PALE_BLUE,BLUE,20)
    for i in range(3): arrow(d,(nodes[i][2]+5,360),(nodes[i+1][0]-5,360))
    card(d,(330,650,1470,875),"Database safeguards",["Course and teacher assignments are many-to-many.","Course and student enrollment links are stored in junction tables.","A student can have one attendance status per course and date; the database enforces uniqueness."],WHITE,BLUE,19)
    im.save(OUT/"teacher_workflow.png")

save_architecture(); save_student(); save_teacher()
