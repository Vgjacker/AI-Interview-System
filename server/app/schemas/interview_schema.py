from pydantic import BaseModel
from typing import List

class SkillRequest(BaseModel):
    skills: List[str]