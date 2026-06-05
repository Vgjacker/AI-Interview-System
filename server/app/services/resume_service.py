import shutil
import re
from pathlib import Path

from fastapi import HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from app.services.database_service import save_student_upload
from app.utils.pdf_extractor import extract_text_from_pdf
from app.utils.skill_extractor import extract_skills

UPLOAD_FOLDER = "uploads"


def secure_filename(filename):
    filename = Path(filename).name
    filename = re.sub(r"[^A-Za-z0-9_.-]", "_", filename)
    return filename.strip("._")


def extract_student_details(text):
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text)
    phone_match = re.search(r"(?:\+91[\s-]?)?[6-9]\d{9}", text)

    return {
        "name": lines[0] if lines else "Unknown Student",
        "email": email_match.group(0) if email_match else "",
        "phone": phone_match.group(0) if phone_match else "",
    }


async def save_resume(file: UploadFile):

    filename = secure_filename(file.filename or "")

    if not filename:
        raise HTTPException(status_code=400, detail="Invalid file name.")

    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF resume.")

    upload_dir = Path(UPLOAD_FOLDER)
    upload_dir.mkdir(parents=True, exist_ok=True)

    file_location = upload_dir / filename

    with file_location.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    extracted_text = await run_in_threadpool(extract_text_from_pdf, file_location)

    if extracted_text.startswith("Error extracting PDF"):
        raise HTTPException(status_code=422, detail=extracted_text)

    skills = extract_skills(extracted_text)
    student_details = extract_student_details(extracted_text)
    database_result = await run_in_threadpool(
        save_student_upload,
        {
            **student_details,
            "filename": filename,
            "skills": skills,
            "resumeText": extracted_text,
        },
    )

    return {
        "message": "Resume uploaded successfully",
        "filename": filename,
        "student": student_details,
        "database": database_result,
        "text": extracted_text,
        "skills": skills
    }
