from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


# ---------- Auth ----------
class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class GoogleLoginRequest(BaseModel):
    id_token: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8)


class UserOut(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    avatar_url: str | None = None
    is_verified: bool
    is_admin: bool
    current_streak: int
    longest_streak: int
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Dashboard ----------
class DashboardStats(BaseModel):
    total_points: int
    coding_points: int
    interview_points: int
    aptitude_points: int
    problems_solved: int
    interviews_completed: int
    current_streak: int
    longest_streak: int
    global_rank: int | None = None
    skill_breakdown: dict[str, float]


# ---------- Resume ----------
class ResumeOut(BaseModel):
    id: str
    file_name: str
    ats_score: float
    detected_skills: list[str]
    missing_skills: list[str]
    suggestions: list[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Coding ----------
class TestCaseOut(BaseModel):
    id: str
    input_data: str
    expected_output: str
    is_hidden: bool

    class Config:
        from_attributes = True


class CodingProblemOut(BaseModel):
    id: str
    title: str
    slug: str
    description: str
    difficulty: str
    topic: str
    company_tags: list[str]
    starter_code: str | None
    sample_input: str | None
    sample_output: str | None
    time_limit_minutes: int

    class Config:
        from_attributes = True


class CodingProblemListItem(BaseModel):
    id: str
    title: str
    slug: str
    difficulty: str
    topic: str
    company_tags: list[str]

    class Config:
        from_attributes = True


class SubmitCodeRequest(BaseModel):
    problem_id: str
    code: str
    language: str = "python"


class SubmissionOut(BaseModel):
    id: str
    problem_id: str
    status: str
    passed_tests: int
    total_tests: int
    runtime_ms: int | None
    submitted_at: datetime

    class Config:
        from_attributes = True


# ---------- Company questions ----------
class CompanyQuestionOut(BaseModel):
    id: str
    company: str
    question: str
    category: str
    difficulty: str
    tips: str | None

    class Config:
        from_attributes = True


# ---------- Interview AI ----------
class StartInterviewRequest(BaseModel):
    mode: str = "hr"
    role_target: str | None = None


class InterviewMessageRequest(BaseModel):
    session_id: str
    message: str


class InterviewMessageResponse(BaseModel):
    session_id: str
    reply: str
    is_complete: bool = False


class InterviewFeedback(BaseModel):
    session_id: str
    communication_score: float
    confidence_score: float
    technical_score: float
    overall_feedback: str


# ---------- Aptitude ----------
class AptitudeQuestionOut(BaseModel):
    id: str
    category: str
    question: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str

    class Config:
        from_attributes = True


class AptitudeAnswerRequest(BaseModel):
    question_id: str
    selected_option: str


class AptitudeAnswerResult(BaseModel):
    is_correct: bool
    correct_option: str
    explanation: str | None


# ---------- Leaderboard ----------
class LeaderboardEntry(BaseModel):
    rank: int
    user_id: str
    full_name: str
    avatar_url: str | None
    total_points: int


# ---------- Admin ----------
class AdminStats(BaseModel):
    total_users: int
    total_submissions: int
    total_interviews: int
    total_resumes: int
    active_today: int
