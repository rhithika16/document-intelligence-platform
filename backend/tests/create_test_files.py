from pathlib import Path
from docx import Document
from reportlab.pdfgen import canvas


# ---------------------------------------
# Test files directory
# ---------------------------------------

TEST_FILES = Path(__file__).parent / "test_files"

TEST_FILES.mkdir(exist_ok=True)


# ---------------------------------------
# Sample document content
# ---------------------------------------

content = """Employee Policy

Employees must follow the company working hours.

Working hours are from 9 AM to 6 PM.

Employees should inform their manager before taking leave.
"""


# ---------------------------------------
# Create DOCX
# ---------------------------------------

docx_path = TEST_FILES / "employee_policy.docx"

document = Document()

for line in content.splitlines():
    document.add_paragraph(line)

document.save(docx_path)

print("Created:", docx_path)


# ---------------------------------------
# Create PDF
# ---------------------------------------

pdf_path = TEST_FILES / "employee_policy.pdf"

pdf = canvas.Canvas(str(pdf_path))

y_position = 800

for line in content.splitlines():

    pdf.drawString(50, y_position, line)

    y_position -= 25

pdf.save()

print("Created:", pdf_path)


print("\nTest files created successfully.")