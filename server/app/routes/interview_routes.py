from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

from app.services.interview_service import generate_questions

router = APIRouter()


class SkillRequest(BaseModel):
    skills: List[str]


@router.post("/generate-questions")
def generate_interview_questions(request: SkillRequest):

    skills = request.skills

    if not skills:
        return {
            "questions": [],
            "message": "Upload resume first"
        }

    questions = generate_questions(skills)

    return {
        "questions": questions
    }