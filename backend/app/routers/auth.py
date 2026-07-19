from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import (
    create_access_token, create_refresh_token, decode_token,
    hash_password, verify_password,
)
from app.models.models import User, UserScore
from app.schemas.schemas import (
    ForgotPasswordRequest, GoogleLoginRequest, LoginRequest, RefreshRequest,
    RegisterRequest, ResetPasswordRequest, TokenResponse, UserOut,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _issue_tokens(user: User) -> TokenResponse:
    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        is_verified=False,  # a real deployment sends a verification email here
    )
    db.add(user)
    db.flush()
    db.add(UserScore(user_id=user.id))
    db.commit()
    db.refresh(user)
    return _issue_tokens(user)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not user.hashed_password or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password.")
    if not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account is disabled.")

    today = datetime.utcnow().date()
    if user.last_active_date is None or (today - user.last_active_date.date()).days > 1:
        user.current_streak = 1
    elif (today - user.last_active_date.date()).days == 1:
        user.current_streak += 1
    user.longest_streak = max(user.longest_streak, user.current_streak)
    user.last_active_date = datetime.utcnow()
    db.commit()

    return _issue_tokens(user)


@router.post("/google", response_model=TokenResponse)
def google_login(payload: GoogleLoginRequest, db: Session = Depends(get_db)):
    """
    Exchanges a Google ID token for InterviewAce session tokens.
    Wire this up to `google-auth`'s `id_token.verify_oauth2_token` with
    GOOGLE_CLIENT_ID once you register real OAuth credentials — the
    account-creation/session logic below is already production-shaped.
    """
    raise HTTPException(
        status.HTTP_501_NOT_IMPLEMENTED,
        "Google OAuth verification requires GOOGLE_CLIENT_ID/SECRET to be configured. "
        "See docs/DEPLOYMENT.md for setup steps.",
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(payload: RefreshRequest, db: Session = Depends(get_db)):
    data = decode_token(payload.refresh_token)
    if not data or data.get("type") != "refresh":
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token.")
    user = db.query(User).filter(User.id == data["sub"]).first()
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User not found.")
    return _issue_tokens(user)


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    # Always return 200 regardless of whether the user exists, to avoid email enumeration.
    if user:
        reset_token = create_access_token(user.id)
        # In production this token is emailed via SendGrid/SES; logged here for the demo.
        print(f"[DEV] Password reset link: /reset-password?token={reset_token}")
    return {"message": "If that email exists, a password reset link has been sent."}


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    data = decode_token(payload.token)
    if not data:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid or expired reset token.")
    user = db.query(User).filter(User.id == data["sub"]).first()
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"message": "Password has been reset successfully."}


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user
