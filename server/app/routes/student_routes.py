from fastapi import APIRouter, HTTPException
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError

from app.services.database_service import list_student_uploads

router = APIRouter()


@router.get("/students")
def get_students():
    try:
        return {
            "students": list_student_uploads()
        }
    except (PyMongoError, ServerSelectionTimeoutError) as error:
        raise HTTPException(
            status_code=503,
            detail=f"MongoDB is not available: {error}",
        )
