from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.interview_routes import router as interview_router
from app.routes.resume_routes import router as resume_router
from app.routes.evaluation_routes import router as evaluation_router
from app.routes.report_routes import router as report_router
from app.routes.student_routes import router as student_router

app = FastAPI(
    title="AI Interview Preparation API",
    version="1.0.0",
)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "AI Interview Preparation Backend Running",
        "docs": "/docs",
    }

app.include_router(resume_router)
app.include_router(interview_router)
app.include_router(evaluation_router)
app.include_router(report_router)
app.include_router(student_router)
