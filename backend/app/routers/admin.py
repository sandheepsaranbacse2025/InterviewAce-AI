from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_admin
from app.models.models import (
    CodingProblem, CompanyQuestion, InterviewSession, Resume, Submission, TestCase, User,
)
from app.schemas.schemas import AdminStats, UserOut

router = APIRouter(prefix="/admin", tags=["Admin Panel"])


@router.get("/stats", response_model=AdminStats)
def admin_stats(db: Session = Depends(get_db), _admin: User = Depends(get_current_admin)):
    since = datetime.utcnow() - timedelta(days=1)
    return AdminStats(
        total_users=db.query(User).count(),
        total_submissions=db.query(Submission).count(),
        total_interviews=db.query(InterviewSession).count(),
        total_resumes=db.query(Resume).count(),
        active_today=db.query(User).filter(User.last_active_date >= since).count(),
    )


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), _admin: User = Depends(get_current_admin)):
    return db.query(User).order_by(User.created_at.desc()).all()


@router.patch("/users/{user_id}/toggle-active", response_model=UserOut)
def toggle_user_active(user_id: str, db: Session = Depends(get_db), _admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: str, db: Session = Depends(get_db), _admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    db.delete(user)
    db.commit()


@router.post("/coding-problems", status_code=status.HTTP_201_CREATED)
def create_coding_problem(payload: dict, db: Session = Depends(get_db), _admin: User = Depends(get_current_admin)):
    """Accepts the same shape as CodingProblemOut plus a `test_cases` list of
    {input_data, expected_output, is_hidden}."""
    test_cases = payload.pop("test_cases", [])
    problem = CodingProblem(**{k: v for k, v in payload.items() if k != "id"})
    db.add(problem)
    db.flush()
    for tc in test_cases:
        db.add(TestCase(problem_id=problem.id, **tc))
    db.commit()
    return {"id": problem.id, "message": "Coding problem created."}


@router.post("/company-questions", status_code=status.HTTP_201_CREATED)
def create_company_question(payload: dict, db: Session = Depends(get_db), _admin: User = Depends(get_current_admin)):
    question = CompanyQuestion(**{k: v for k, v in payload.items() if k != "id"})
    db.add(question)
    db.commit()
    return {"id": question.id, "message": "Company question created."}
