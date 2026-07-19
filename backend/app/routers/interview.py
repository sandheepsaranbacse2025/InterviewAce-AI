import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import InterviewMode, InterviewSession, User, UserScore
from app.schemas.schemas import (
    InterviewFeedback, InterviewMessageRequest, InterviewMessageResponse, StartInterviewRequest,
)
from app.services.ai_service import evaluate_interview, get_next_interview_message

router = APIRouter(prefix="/interview", tags=["HR Interview AI"])

MAX_QUESTIONS = 5


@router.post("/start", response_model=InterviewMessageResponse, status_code=status.HTTP_201_CREATED)
def start_interview(
    payload: StartInterviewRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        mode = InterviewMode(payload.mode)
    except ValueError:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "mode must be one of hr, technical, behavioral.")

    session = InterviewSession(user_id=current_user.id, mode=mode, role_target=payload.role_target, transcript="[]")
    db.add(session)
    db.flush()

    opener = get_next_interview_message(mode.value, payload.role_target, [])
    transcript = [{"role": "assistant", "content": opener}]
    session.transcript = json.dumps(transcript)
    db.commit()

    return InterviewMessageResponse(session_id=session.id, reply=opener)


@router.post("/message", response_model=InterviewMessageResponse)
def send_message(
    payload: InterviewMessageRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(InterviewSession)
        .filter(InterviewSession.id == payload.session_id, InterviewSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Interview session not found.")
    if session.completed_at:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This interview session has already ended.")

    transcript = json.loads(session.transcript or "[]")
    transcript.append({"role": "user", "content": payload.message})

    asked_count = len([t for t in transcript if t["role"] == "assistant"])
    is_complete = asked_count >= MAX_QUESTIONS

    if is_complete:
        reply = "Thanks — that's all my questions for this session. Click 'Finish Interview' to get your feedback."
    else:
        reply = get_next_interview_message(session.mode.value, session.role_target, transcript)

    transcript.append({"role": "assistant", "content": reply})
    session.transcript = json.dumps(transcript)
    db.commit()

    return InterviewMessageResponse(session_id=session.id, reply=reply, is_complete=is_complete)


@router.post("/{session_id}/finish", response_model=InterviewFeedback)
def finish_interview(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(InterviewSession)
        .filter(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Interview session not found.")

    transcript = json.loads(session.transcript or "[]")
    evaluation = evaluate_interview(session.mode.value, transcript)

    session.communication_score = evaluation["communication_score"]
    session.confidence_score = evaluation["confidence_score"]
    session.technical_score = evaluation["technical_score"]
    session.overall_feedback = evaluation["overall_feedback"]
    session.completed_at = datetime.utcnow()

    score = db.query(UserScore).filter(UserScore.user_id == current_user.id).first()
    if score:
        points = int(
            (evaluation["communication_score"] + evaluation["confidence_score"] + evaluation["technical_score"]) / 10
        )
        score.interview_points += points
        score.total_points += points

    db.commit()

    return InterviewFeedback(
        session_id=session.id,
        communication_score=session.communication_score,
        confidence_score=session.confidence_score,
        technical_score=session.technical_score,
        overall_feedback=session.overall_feedback,
    )
