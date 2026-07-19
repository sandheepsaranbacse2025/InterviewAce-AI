from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import CompanyQuestion
from app.schemas.schemas import CompanyQuestionOut

router = APIRouter(prefix="/companies", tags=["Company Questions"])

SUPPORTED_COMPANIES = [
    "Amazon", "Google", "Microsoft", "Netflix", "Apple", "Meta", "Infosys", "TCS", "Zoho",
]


@router.get("", response_model=list[str])
def list_companies():
    return SUPPORTED_COMPANIES


@router.get("/{company}/questions", response_model=list[CompanyQuestionOut])
def get_company_questions(company: str, db: Session = Depends(get_db)):
    return (
        db.query(CompanyQuestion)
        .filter(CompanyQuestion.company.ilike(company))
        .all()
    )
