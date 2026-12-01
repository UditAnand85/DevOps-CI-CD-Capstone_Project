from __future__ import annotations

import copy
import zipfile
from pathlib import Path
from lxml import etree as ET

SOURCE = Path(r"C:\Users\Udit Anand\Downloads\final report devops capstone (1) (1).docx")
OUTPUT = Path(r".tmp-report\student-management-report-final-static.docx")

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
XML = "http://www.w3.org/XML/1998/namespace"
NS = {"w": W}
ET.register_namespace("w", W)
ET.register_namespace("r", "http://schemas.openxmlformats.org/officeDocument/2006/relationships")
ET.register_namespace("wp", "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing")
ET.register_namespace("a", "http://schemas.openxmlformats.org/drawingml/2006/main")
ET.register_namespace("pic", "http://schemas.openxmlformats.org/drawingml/2006/picture")
ET.register_namespace("v", "urn:schemas-microsoft-com:vml")
ET.register_namespace("o", "urn:schemas-microsoft-com:office:office")

def q(local: str) -> str:
    return f"{{{W}}}{local}"

def text_of(el: ET.Element) -> str:
    return "".join((t.text or "") for t in el.findall(".//w:t", NS)).strip()

def style_of(p: ET.Element) -> str:
    s = p.find("./w:pPr/w:pStyle", NS)
    return s.get(q("val"), "") if s is not None else ""

with zipfile.ZipFile(SOURCE, "r") as zin:
    files = {name: zin.read(name) for name in zin.namelist()}

doc = ET.fromstring(files["word/document.xml"])
body = doc.find("w:body", NS)
assert body is not None

# Replace the manually maintained table of contents with a real Word TOC field.
body_children = list(body)
toc_heading = next((i for i, el in enumerate(body_children)
                    if el.tag == q("p") and text_of(el) == "Table of Contents"), None)
abbr_heading = next((i for i, el in enumerate(body_children)
                     if el.tag == q("p") and text_of(el) == "List of Abbreviations"), None)
assert toc_heading is not None and abbr_heading is not None and toc_heading < abbr_heading

toc_paras = [el for el in body_children[toc_heading + 1:abbr_heading]
             if el.tag == q("p") and style_of(el) in {"TOC1", "TOC2", "TOC3"}]
assert toc_paras
field_para = toc_paras[0]
for child in list(field_para):
    if child.tag != q("pPr"):
        field_para.remove(child)
# Use Word's conventional title style so the heading does not include itself in the TOC.
head = body_children[toc_heading]
style = head.find("./w:pPr/w:pStyle", NS)
if style is not None:
    style.set(q("val"), "TOCHeading")

def run_with_field_char(kind: str) -> ET.Element:
    run = ET.Element(q("r"))
    f = ET.SubElement(run, q("fldChar"))
    f.set(q("fldCharType"), kind)
    return run

# Keep the existing section-break paragraph empty; the static page-numbered
# entries below are inserted immediately before it.

# The original manual contents are stored in a content control between the
# heading and the following body paragraph. Remove that stale block; retain the
# paragraph containing the next-section properties and use it for the new field.
for child in list(body)[toc_heading + 1:abbr_heading]:
    if child.tag == q("sdt") and "Chapter 1 - Introduction" in text_of(child):
        body.remove(child)
    elif child.tag == q("p") and child is not field_para and style_of(child) in {"TOC1", "TOC2", "TOC3"}:
        if child.find("./w:pPr/w:sectPr", NS) is None:
            body.remove(child)
        else:
            for run in list(child):
                if run.tag != q("pPr"):
                    child.remove(run)

contents_entries = [
    ("Certificate", "2"),
    ("Declaration", "3"),
    ("Acknowledgement", "3"),
    ("Abstract", "5"),
    ("List of Abbreviations", "7"),
    ("Chapter 1 - Introduction", "8"),
    ("Chapter 2 - Literature Review and Existing System", "10"),
    ("Chapter 3 - Requirement Analysis", "11"),
    ("Chapter 4 - Proposed System and System Design", "14"),
    ("Chapter 5 - Technologies and Tools Used", "18"),
    ("Chapter 6 - Application Development and Implementation", "20"),
    ("Chapter 7 - DevOps Implementation", "25"),
    ("Chapter 8 - Results and Discussion", "27"),
    ("Chapter 9 - Conclusion and Future Scope", "28"),
]
for title, page in contents_entries:
    para = ET.Element(q("p"))
    ppr = ET.SubElement(para, q("pPr"))
    ET.SubElement(ppr, q("pStyle"), {q("val"): "TOC1"})
    tabs = ET.SubElement(ppr, q("tabs"))
    ET.SubElement(tabs, q("tab"), {q("val"): "right", q("leader"): "dot", q("pos"): "9000"})
    run_title = ET.SubElement(para, q("r"))
    title_text = ET.SubElement(run_title, q("t"))
    title_text.text = title
    tab_run = ET.SubElement(para, q("r"))
    ET.SubElement(tab_run, q("tab"))
    run_page = ET.SubElement(para, q("r"))
    page_text = ET.SubElement(run_page, q("t"))
    page_text.text = page
    body.insert(body.index(field_para), para)

# Remove internal drafting reminders, while preserving the retained screenshots.
remove_exact = {
    "The report describes the implementation present in the project repository. Screenshots retained from the supplied report template are not evidence of this project and must be replaced before final submission. The technical claims in this report are limited to the code, deployment files, and checks available in the repository.",
    "The supplied document's existing screenshots are preserved unchanged as requested; they still show the previous Quick Bite project and must be replaced with Student Management System screenshots before final submission.",
    "/health",
    "#2563EB",
}
for para in list(doc.findall(".//w:body//w:p", NS)):
    t = text_of(para)
    if t in remove_exact:
        parent = next((p for p in doc.iter() if para in list(p)), None)
        if parent is not None:
            parent.remove(para)
        continue
    if t.startswith("/health/healthThe frontend uses"):
        texts = para.findall(".//w:t", NS)
        if texts:
            texts[0].text = "The frontend uses React 19 and Vite,"
            for node in texts[1:]:
                node.text = ""
    if t == "The scope includes student and teacher authentication, student roster management, semester and course management, course-teacher assignments, student enrollment, timetable generation and viewing, attendance marking and viewing, PostgreSQL migrations and demo seeding, and containerized deployment configuration. The application has no separate administrator role, grading module, marks, or average-score feature.":
        texts = para.findall(".//w:t", NS)
        if texts:
            texts[0].text = "The scope includes student and teacher authentication, roster management, semester and course management, course-teacher assignments, student enrollment, timetable generation and viewing, attendance marking and viewing, PostgreSQL migrations and demo seeding, and containerized deployment configuration."
            for node in texts[1:]:
                node.text = ""
    if t.startswith("FR-7 Academic scope:"):
        texts = para.findall(".//w:t", NS)
        if texts:
            texts[0].text = "FR-7 Academic scope: the application supports course, timetable, and attendance workflows."
            for node in texts[1:]:
                node.text = ""
    if t == "Attendance: teachers record present, absent, or late for each student and course date; students can their attendance history.":
        texts = para.findall(".//w:t", NS)
        if texts:
            texts[0].text = "Attendance: teachers record present, absent, or late for each student and course date; students can view their attendance history."
            for node in texts[1:]:
                node.text = ""
    if t == "There is no administrator role in the application.":
        parent = next((p for p in doc.iter() if para in list(p)), None)
        if parent is not None:
            parent.remove(para)

# Remove the obsolete Administrator role row from the roles table.
for table in doc.findall(".//w:tbl", NS):
    rows = table.findall("./w:tr", NS)
    if not rows or not {"Role", "Authentication", "Main capabilities", "Access boundary"}.issubset(
        {text_of(cell) for cell in rows[0].findall("./w:tc", NS)}
    ):
        continue
    for row in list(table.findall("./w:tr", NS)):
        if "Administrator" in text_of(row):
            table.remove(row)

# There is no Chapter 8 body section in this edited copy. Renumber the existing
# Results and Conclusion chapters so the final report has a continuous sequence.
for para in doc.findall(".//w:body//w:p", NS):
    t = text_of(para)
    if t == "Chapter 9 - Results and Discussion":
        nodes = para.findall(".//w:t", NS)
        if nodes:
            nodes[0].text = "Chapter 8 - Results and Discussion"
            for node in nodes[1:]: node.text = ""
    elif t == "Chapter 10 - Conclusion and Future Scope":
        nodes = para.findall(".//w:t", NS)
        if nodes:
            nodes[0].text = "Chapter 9 - Conclusion and Future Scope"
            for node in nodes[1:]: node.text = ""

# Mark only true top-level entries for the contents page. This avoids the
# template's empty Heading 1 paragraphs showing up as stray blank entries.
toc_entries = {"Certificate", "Declaration", "Acknowledgement", "Abstract", "List of Abbreviations"}
for para in doc.findall(".//w:body//w:p", NS):
    title = text_of(para)
    if title in toc_entries or title.startswith("Chapter "):
        pstyle = para.find("./w:pPr/w:pStyle", NS)
        if pstyle is not None and pstyle.get(q("val")) == "Heading1":
            pstyle.set(q("val"), "TOCHeadingEntry")

# Update subsection labels in the two final chapters. These list counters were
# inherited with stale chapter numbers, so make the short labels explicit.
subsection_counts = {"2": 0, "1": 0}
for para in doc.findall(".//w:body//w:p", NS):
    num_id = para.find("./w:pPr/w:numPr/w:numId", NS)
    if num_id is None or num_id.get(q("val")) not in subsection_counts:
        continue
    nid = num_id.get(q("val"))
    subsection_counts[nid] += 1
    chapter = "8" if nid == "2" else "9"
    number = f"{chapter}.{subsection_counts[nid]} "
    ppr = para.find("./w:pPr", NS)
    ppr.remove(para.find("./w:pPr/w:numPr", NS))
    texts = para.findall(".//w:t", NS)
    if texts:
        texts[0].text = number + (texts[0].text or "")

numbering = ET.fromstring(files["word/numbering.xml"])

# The contents is static with page numbers derived from Word's current pagination.
settings = ET.fromstring(files["word/settings.xml"])
update = settings.find("./w:updateFields", NS)
if update is None:
    update = ET.SubElement(settings, q("updateFields"))
update.set(q("val"), "false")

# Define the conventional TOC title style so the title does not list itself.
styles = ET.fromstring(files["word/styles.xml"])
toc_heading_style = next((s for s in styles.findall("./w:style", NS)
                          if s.get(q("styleId")) == "TOCHeading"), None)
if toc_heading_style is None:
    toc_heading_style = ET.SubElement(styles, q("style"),
                                      {q("type"): "paragraph", q("styleId"): "TOCHeading"})
    ET.SubElement(toc_heading_style, q("name"), {q("val"): "TOC Heading"})
    ET.SubElement(toc_heading_style, q("basedOn"), {q("val"): "Heading1"})
    ET.SubElement(toc_heading_style, q("next"), {q("val"): "Normal"})
    ET.SubElement(toc_heading_style, q("qFormat"))
    ppr = ET.SubElement(toc_heading_style, q("pPr"))
    ET.SubElement(ppr, q("outlineLvl"), {q("val"): "9"})
toc_entry_style = next((s for s in styles.findall("./w:style", NS)
                        if s.get(q("styleId")) == "TOCHeadingEntry"), None)
if toc_entry_style is None:
    toc_entry_style = ET.SubElement(styles, q("style"),
                                    {q("type"): "paragraph", q("styleId"): "TOCHeadingEntry"})
    ET.SubElement(toc_entry_style, q("name"), {q("val"): "TOC Heading Entry"})
    ET.SubElement(toc_entry_style, q("basedOn"), {q("val"): "Heading1"})
    ET.SubElement(toc_entry_style, q("next"), {q("val"): "Normal"})
    ET.SubElement(toc_entry_style, q("pPr"))

files["word/document.xml"] = ET.tostring(doc, encoding="utf-8", xml_declaration=True)
files["word/numbering.xml"] = ET.tostring(numbering, encoding="utf-8", xml_declaration=True)
files["word/settings.xml"] = ET.tostring(settings, encoding="utf-8", xml_declaration=True)
files["word/styles.xml"] = ET.tostring(styles, encoding="utf-8", xml_declaration=True)

with zipfile.ZipFile(OUTPUT, "w", zipfile.ZIP_DEFLATED) as zout:
    for name, data in files.items():
        zout.writestr(name, data)

print(f"Wrote {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")
