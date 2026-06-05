from fastapi import APIRouter
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from typing import List, Optional

from app.services.report_service import generate_report

router = APIRouter()


class EvaluationItem(BaseModel):
    question: str
    answer: Optional[str] = ""
    feedback: Optional[str] = ""
    score: float
    topic: str


class ReportRequest(BaseModel):
    skills: list
    averageScore: str
    totalQuestions: int
    questionsAttempted: int
    confidence: int
    recommendation: str
    strongTopics: List[str] = Field(default_factory=list)
    weakTopics: List[str] = Field(default_factory=list)
    evaluations: List[EvaluationItem] = Field(default_factory=list)

@router.post("/generate-report")
def create_report(data: ReportRequest):

    pdf_path = generate_report(data.dict())

    return FileResponse(
        path=pdf_path,
        filename="Interview_Report.pdf",
        media_type="application/pdf"
    )
