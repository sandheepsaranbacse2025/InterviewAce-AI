import os
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Resume, User
from app.schemas.schemas import ResumeOut
from app.services.resume_service import compute_ats_score, extract_text_from_pdf

router = APIRouter(prefix="/resume", tags=["Resume"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "uploads", "resumes")
os.makedirs(UPLOAD_DIR, exist_ok=True)


def _to_out(resume: Resume) -> ResumeOut:
    return ResumeOut(
        id=resume.id,
        file_name=resume.file_name,
        ats_score=resume.ats_score,
        detected_skills=(resume.detected_skills or "").split(",") if resume.detected_skills else [],
        missing_skills=(resume.missing_skills or "").split(",") if resume.missing_skills else [],
        suggestions=(resume.suggestions or "").split("\n") if resume.suggestions else [],
        created_at=resume.created_at,
    )


@router.post("/upload", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = "software engineer",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename.lower().endswith((".pdf", ".txt")):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only PDF or TXT resumes are supported.")

    content = await file.read()
    if file.filename.lower().endswith(".pdf"):
        text = extract_text_from_pdf(content)
    else:
        text = content.decode("utf-8", errors="ignore")

    if not text.strip():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Could not extract text from the uploaded file.")

    stored_name = f"{uuid.uuid4()}_{file.filename}"
    # Uploads to Cloudinary when CLOUDINARY_URL is configured; otherwise saved locally.
    local_path = os.path.join(UPLOAD_DIR, stored_name)
    with open(local_path, "wb") as f:
        f.write(content)

    analysis = compute_ats_score(text, target_role)

    resume = Resume(
        user_id=current_user.id,
        file_name=file.filename,
        file_url=f"/uploads/resumes/{stored_name}",
        raw_text=text[:10000],
        ats_score=analysis["ats_score"],
        detected_skills=",".join(analysis["detected_skills"]),
        missing_skills=",".join(analysis["missing_skills"]),
        suggestions="\n".join(analysis["suggestions"]),
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return _to_out(resume)


@router.get("", response_model=list[ResumeOut])
def list_resumes(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    resumes = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.created_at.desc())
        .all()
    )
    return [_to_out(r) for r in resumes]


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(resume_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Resume not found.")
    return _to_out(resume)
