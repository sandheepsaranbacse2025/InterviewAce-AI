import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean, Column, DateTime, Enum, Float, ForeignKey, Integer,
    String, Text, UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


def gen_uuid() -> str:
    return str(uuid.uuid4())


class DifficultyLevel(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class AptitudeCategory(str, enum.Enum):
    QUANTITATIVE = "quantitative"
    LOGICAL = "logical"
    VERBAL = "verbal"


class InterviewMode(str, enum.Enum):
    HR = "hr"
    TECHNICAL = "technical"
    BEHAVIORAL = "behavioral"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)  # nullable to support OAuth-only users
    google_id = Column(String, unique=True, nullable=True)
    avatar_url = Column(String, nullable=True)
    is_verified = Column(Boolean, default=False)
    is_admin = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    last_active_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="user", cascade="all, delete-orphan")
    interview_sessions = relationship("InterviewSession", back_populates="user", cascade="all, delete-orphan")
    aptitude_attempts = relationship("AptitudeAttempt", back_populates="user", cascade="all, delete-orphan")
    achievements = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")
    score = relationship("UserScore", back_populates="user", uselist=False, cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    file_name = Column(String, nullable=False)
    file_url = Column(String, nullable=True)  # Cloudinary URL when configured, else local path
    raw_text = Column(Text, nullable=True)
    ats_score = Column(Float, default=0.0)
    detected_skills = Column(Text, nullable=True)  # comma-separated
    missing_skills = Column(Text, nullable=True)  # comma-separated
    suggestions = Column(Text, nullable=True)  # newline-separated
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="resumes")


class CodingProblem(Base):
    __tablename__ = "coding_problems"

    id = Column(String, primary_key=True, default=gen_uuid)
    title = Column(String(200), nullable=False)
    slug = Column(String(200), unique=True, nullable=False)
    description = Column(Text, nullable=False)
    difficulty = Column(Enum(DifficultyLevel), default=DifficultyLevel.EASY)
    topic = Column(String(100), nullable=False)  # arrays, dp, graphs, strings...
    company_tags = Column(String(300), nullable=True)  # comma-separated
    starter_code = Column(Text, nullable=True)
    sample_input = Column(Text, nullable=True)
    sample_output = Column(Text, nullable=True)
    time_limit_minutes = Column(Integer, default=30)

    test_cases = relationship("TestCase", back_populates="problem", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="problem", cascade="all, delete-orphan")


class TestCase(Base):
    __tablename__ = "test_cases"

    id = Column(String, primary_key=True, default=gen_uuid)
    problem_id = Column(String, ForeignKey("coding_problems.id"), nullable=False)
    input_data = Column(Text, nullable=False)
    expected_output = Column(Text, nullable=False)
    is_hidden = Column(Boolean, default=False)

    problem = relationship("CodingProblem", back_populates="test_cases")


class Submission(Base):
    __tablename__ = "submissions"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    problem_id = Column(String, ForeignKey("coding_problems.id"), nullable=False)
    code = Column(Text, nullable=False)
    language = Column(String(30), default="python")
    status = Column(String(30), default="pending")  # accepted, wrong_answer, error
    passed_tests = Column(Integer, default=0)
    total_tests = Column(Integer, default=0)
    runtime_ms = Column(Integer, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="submissions")
    problem = relationship("CodingProblem", back_populates="submissions")


class CompanyQuestion(Base):
    __tablename__ = "company_questions"

    id = Column(String, primary_key=True, default=gen_uuid)
    company = Column(String(80), nullable=False, index=True)  # Amazon, Google, Microsoft...
    question = Column(Text, nullable=False)
    category = Column(String(50), default="technical")  # technical, hr, system_design
    difficulty = Column(Enum(DifficultyLevel), default=DifficultyLevel.MEDIUM)
    tips = Column(Text, nullable=True)


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    mode = Column(Enum(InterviewMode), default=InterviewMode.HR)
    role_target = Column(String(120), nullable=True)  # e.g. "SDE-1 at Amazon"
    transcript = Column(Text, nullable=True)  # JSON-encoded list of {role, content}
    communication_score = Column(Float, nullable=True)
    confidence_score = Column(Float, nullable=True)
    technical_score = Column(Float, nullable=True)
    overall_feedback = Column(Text, nullable=True)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="interview_sessions")


class AptitudeQuestion(Base):
    __tablename__ = "aptitude_questions"

    id = Column(String, primary_key=True, default=gen_uuid)
    category = Column(Enum(AptitudeCategory), nullable=False)
    question = Column(Text, nullable=False)
    option_a = Column(String(300), nullable=False)
    option_b = Column(String(300), nullable=False)
    option_c = Column(String(300), nullable=False)
    option_d = Column(String(300), nullable=False)
    correct_option = Column(String(1), nullable=False)  # a, b, c, d
    explanation = Column(Text, nullable=True)


class AptitudeAttempt(Base):
    __tablename__ = "aptitude_attempts"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    question_id = Column(String, ForeignKey("aptitude_questions.id"), nullable=False)
    selected_option = Column(String(1), nullable=False)
    is_correct = Column(Boolean, default=False)
    attempted_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="aptitude_attempts")


class UserScore(Base):
    """Aggregated leaderboard score, recomputed as the user completes activities."""
    __tablename__ = "user_scores"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    coding_points = Column(Integer, default=0)
    interview_points = Column(Integer, default=0)
    aptitude_points = Column(Integer, default=0)
    total_points = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="score")


class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(String, primary_key=True, default=gen_uuid)
    code = Column(String(60), unique=True, nullable=False)
    title = Column(String(120), nullable=False)
    description = Column(String(300), nullable=False)
    icon = Column(String(50), default="award")
    points_required = Column(Integer, default=0)


class UserAchievement(Base):
    __tablename__ = "user_achievements"
    __table_args__ = (UniqueConstraint("user_id", "achievement_id", name="uq_user_achievement"),)

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    achievement_id = Column(String, ForeignKey("achievements.id"), nullable=False)
    unlocked_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="achievements")
    achievement = relationship("Achievement")
