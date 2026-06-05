from fastapi import APIRouter, UploadFile, File
from app.services.resume_service import save_resume

router = APIRouter()

@router.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):

    result = await save_resume(file)

    return result