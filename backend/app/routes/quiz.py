from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal
import traceback

from app.services.quiz_service import generate_quiz


router = APIRouter(
    prefix="/api/documents",
    tags=["Quiz"]
)


class QuizRequest(BaseModel):
    text: str
    number: int = Field(default=10, ge=1, le=20)
    difficulty: Literal["easy", "medium", "hard"] = "medium"


@router.post("/quiz")
async def create_quiz(request: QuizRequest):

    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Nội dung tài liệu không được để trống."
        )

    try:
        questions = generate_quiz(
            text=request.text,
            number=request.number,
            difficulty=request.difficulty
        )

        return {
            "message": "Tạo câu hỏi trắc nghiệm thành công!",
            "total_questions": len(questions),
            "questions": questions
        }

    except Exception as error:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Lỗi khi tạo câu hỏi: {str(error)}")