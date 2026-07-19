from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import CodingProblem, Submission, TestCase, User, UserScore
from app.schemas.schemas import (
    CodingProblemListItem, CodingProblemOut, SubmissionOut, SubmitCodeRequest,
)
from app.services.code_execution_service import grade_submission

router = APIRouter(prefix="/coding", tags=["Coding Practice"])

POINTS_BY_DIFFICULTY = {"easy": 10, "medium": 20, "hard": 35}


@router.get("/problems", response_model=list[CodingProblemListItem])
def list_problems(
    difficulty: str | None = None,
    topic: str | None = None,
    company: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(CodingProblem)
    if difficulty:
        query = query.filter(CodingProblem.difficulty == difficulty)
    if topic:
        query = query.filter(CodingProblem.topic == topic)
    if company:
        query = query.filter(CodingProblem.company_tags.ilike(f"%{company}%"))
    problems = query.all()
    return [
        CodingProblemListItem(
            id=p.id, title=p.title, slug=p.slug, difficulty=p.difficulty.value,
            topic=p.topic, company_tags=(p.company_tags or "").split(",") if p.company_tags else [],
        )
        for p in problems
    ]


@router.get("/problems/{slug}", response_model=CodingProblemOut)
def get_problem(slug: str, db: Session = Depends(get_db)):
    p = db.query(CodingProblem).filter(CodingProblem.slug == slug).first()
    if not p:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Problem not found.")
    return CodingProblemOut(
        id=p.id, title=p.title, slug=p.slug, description=p.description,
        difficulty=p.difficulty.value, topic=p.topic,
        company_tags=(p.company_tags or "").split(",") if p.company_tags else [],
        starter_code=p.starter_code, sample_input=p.sample_input,
        sample_output=p.sample_output, time_limit_minutes=p.time_limit_minutes,
    )


@router.post("/submit", response_model=SubmissionOut, status_code=status.HTTP_201_CREATED)
def submit_code(
    payload: SubmitCodeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    problem = db.query(CodingProblem).filter(CodingProblem.id == payload.problem_id).first()
    if not problem:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Problem not found.")
    if payload.language != "python":
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Only Python execution is enabled in this deployment. Extend "
            "code_execution_service.py with additional language runners to support more.",
        )

    test_cases = [
        {"input_data": tc.input_data, "expected_output": tc.expected_output}
        for tc in db.query(TestCase).filter(TestCase.problem_id == problem.id).all()
    ]
    if not test_cases:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "This problem has no test cases configured.")

    result = grade_submission(payload.code, test_cases)

    submission = Submission(
        user_id=current_user.id,
        problem_id=problem.id,
        code=payload.code,
        language=payload.language,
        status=result["status"],
        passed_tests=result["passed_tests"],
        total_tests=result["total_tests"],
        runtime_ms=result["runtime_ms"],
    )
    db.add(submission)

    if result["status"] == "accepted":
        score = db.query(UserScore).filter(UserScore.user_id == current_user.id).first()
        if score:
            points = POINTS_BY_DIFFICULTY.get(problem.difficulty.value, 10)
            score.coding_points += points
            score.total_points += points

    db.commit()
    db.refresh(submission)
    return submission


@router.get("/submissions", response_model=list[SubmissionOut])
def my_submissions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (
        db.query(Submission)
        .filter(Submission.user_id == current_user.id)
        .order_by(Submission.submitted_at.desc())
        .all()
    )
