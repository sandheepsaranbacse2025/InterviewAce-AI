from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import User, UserScore
from app.schemas.schemas import LeaderboardEntry

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard"])


@router.get("/global", response_model=list[LeaderboardEntry])
def global_leaderboard(limit: int = 50, db: Session = Depends(get_db)):
    rows = (
        db.query(UserScore, User)
        .join(User, User.id == UserScore.user_id)
        .order_by(UserScore.total_points.desc())
        .limit(limit)
        .all()
    )
    return [
        LeaderboardEntry(
            rank=i + 1, user_id=user.id, full_name=user.full_name,
            avatar_url=user.avatar_url, total_points=score.total_points,
        )
        for i, (score, user) in enumerate(rows)
    ]
