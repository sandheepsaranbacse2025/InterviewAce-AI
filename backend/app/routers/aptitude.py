from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import AptitudeAttempt, AptitudeQuestion, User, UserScore
from app.schemas.schemas import AptitudeAnswerRequest, AptitudeAnswerResult, AptitudeQuestionOut

router = APIRouter(prefix="/aptitude", tags=["Aptitude"])

POINTS_PER_CORRECT = 5


@router.get("/questions", response_model=list[AptitudeQuestionOut])
def list_questions(category: str | None = None, limit: int = 10, db: Session = Depends(get_db)):
    query = db.query(AptitudeQuestion)
    if category:
        query = query.filter(AptitudeQuestion.category == category)
    return query.limit(limit).all()


@router.post("/answer", response_model=AptitudeAnswerResult)
def submit_answer(
    payload: AptitudeAnswerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = db.query(AptitudeQuestion).filter(AptitudeQuestion.id == payload.question_id).first()
    if not question:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Question not found.")

    is_correct = payload.selected_option.lower() == question.correct_option.lower()

    db.add(AptitudeAttempt(
        user_id=current_user.id,
        question_id=question.id,
        selected_option=payload.selected_option,
        is_correct=is_correct,
    ))

    if is_correct:
        score = db.query(UserScore).filter(UserScore.user_id == current_user.id).first()
        if score:
            score.aptitude_points += POINTS_PER_CORRECT
            score.total_points += POINTS_PER_CORRECT

    db.commit()

    return AptitudeAnswerResult(
        is_correct=is_correct, correct_option=question.correct_option, explanation=question.explanation,
    )
