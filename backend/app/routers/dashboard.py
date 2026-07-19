from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import (
    AptitudeAttempt, InterviewSession, Submission, User, UserScore,
)
from app.schemas.schemas import DashboardStats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    score = db.query(UserScore).filter(UserScore.user_id == current_user.id).first()
    if not score:
        score = UserScore(user_id=current_user.id)
        db.add(score)
        db.commit()

    problems_solved = (
        db.query(Submission)
        .filter(Submission.user_id == current_user.id, Submission.status == "accepted")
        .distinct(Submission.problem_id)
        .count()
    )
    interviews_completed = (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == current_user.id, InterviewSession.completed_at.isnot(None))
        .count()
    )
    aptitude_correct = (
        db.query(AptitudeAttempt)
        .filter(AptitudeAttempt.user_id == current_user.id, AptitudeAttempt.is_correct.is_(True))
        .count()
    )
    aptitude_total = db.query(AptitudeAttempt).filter(AptitudeAttempt.user_id == current_user.id).count()

    # Global rank via total_points ordering.
    higher_scores = db.query(UserScore).filter(UserScore.total_points > score.total_points).count()
    global_rank = higher_scores + 1

    skill_breakdown = {
        "DSA": min(100.0, problems_solved * 8.0),
        "Communication": min(100.0, interviews_completed * 15.0),
        "Aptitude": round((aptitude_correct / aptitude_total * 100) if aptitude_total else 0, 1),
        "System Design": min(100.0, score.interview_points * 0.5),
    }

    return DashboardStats(
        total_points=score.total_points,
        coding_points=score.coding_points,
        interview_points=score.interview_points,
        aptitude_points=score.aptitude_points,
        problems_solved=problems_solved,
        interviews_completed=interviews_completed,
        current_streak=current_user.current_streak,
        longest_streak=current_user.longest_streak,
        global_rank=global_rank,
        skill_breakdown=skill_breakdown,
    )
