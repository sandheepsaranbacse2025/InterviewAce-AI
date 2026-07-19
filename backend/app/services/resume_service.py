"""
Resume parsing + ATS scoring.

Runs fully offline using keyword/heuristic analysis so the feature works
without an OpenAI key. If OPENAI_API_KEY is configured, `ai_service` can be
layered on top for richer natural-language suggestions (see routers/resume.py).
"""
import io
import re

from pypdf import PdfReader

# A representative skills taxonomy. In production this would be a much
# larger, versioned dataset (or a NER model) - kept explicit here so the
# scoring logic is transparent and easy to extend.
SKILL_BANK = [
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "react", "angular", "vue", "next.js", "node.js", "express", "fastapi",
    "django", "flask", "spring boot", "sql", "postgresql", "mysql", "mongodb",
    "redis", "docker", "kubernetes", "aws", "azure", "gcp", "git", "ci/cd",
    "rest api", "graphql", "microservices", "system design", "data structures",
    "algorithms", "machine learning", "tensorflow", "pytorch", "pandas",
    "numpy", "tailwindcss", "html", "css", "linux", "agile", "unit testing",
]

ROLE_CORE_SKILLS = {
    "software engineer": ["python", "java", "data structures", "algorithms", "git", "rest api", "sql"],
    "frontend developer": ["javascript", "react", "html", "css", "typescript", "tailwindcss"],
    "backend developer": ["python", "sql", "rest api", "docker", "microservices", "redis"],
    "full stack developer": ["javascript", "react", "node.js", "sql", "rest api", "git"],
    "data scientist": ["python", "pandas", "numpy", "machine learning", "sql", "tensorflow"],
    "devops engineer": ["docker", "kubernetes", "aws", "ci/cd", "linux", "git"],
}


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception:
        return ""


def detect_skills(text: str) -> list[str]:
    lowered = text.lower()
    return sorted({skill for skill in SKILL_BANK if skill in lowered})


def _has_section(text: str, keywords: list[str]) -> bool:
    lowered = text.lower()
    return any(k in lowered for k in keywords)


def compute_ats_score(text: str, target_role: str = "software engineer") -> dict:
    lowered = text.lower()
    detected = detect_skills(text)
    core_skills = ROLE_CORE_SKILLS.get(target_role.lower(), ROLE_CORE_SKILLS["software engineer"])
    missing = [s for s in core_skills if s not in detected]

    score = 0.0
    suggestions: list[str] = []

    # 1. Skill coverage against target role (40 pts)
    coverage = len([s for s in core_skills if s in detected]) / max(len(core_skills), 1)
    score += coverage * 40
    if coverage < 0.7:
        suggestions.append(
            f"Add more role-relevant skills for '{target_role}': {', '.join(missing) or 'n/a'}."
        )

    # 2. Contact info present (10 pts)
    has_email = bool(re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text))
    has_phone = bool(re.search(r"(\+?\d[\d\-\s]{8,}\d)", text))
    if has_email:
        score += 5
    else:
        suggestions.append("Add a professional email address near the top of your resume.")
    if has_phone:
        score += 5
    else:
        suggestions.append("Add a phone number so recruiters can reach you.")

    # 3. Key sections present (30 pts)
    section_checks = {
        "experience": ["experience", "work history", "employment"],
        "education": ["education", "b.tech", "bachelor", "university", "college"],
        "projects": ["projects", "project"],
        "skills": ["skills", "technical skills"],
    }
    section_points = 30 / len(section_checks)
    for name, keywords in section_checks.items():
        if _has_section(text, keywords):
            score += section_points
        else:
            suggestions.append(f"Add a clear '{name.title()}' section — ATS systems look for standard headers.")

    # 4. Quantified impact - numbers/metrics in bullet points (10 pts)
    metric_hits = len(re.findall(r"\b\d+%|\b\d+x\b|\$\d+|\b\d{2,}\+?\b", text))
    if metric_hits >= 3:
        score += 10
    else:
        score += min(metric_hits, 3) * (10 / 3)
        suggestions.append("Quantify achievements with numbers (e.g. 'reduced latency by 30%').")

    # 5. Length sanity check (10 pts) — not too short, not bloated
    word_count = len(lowered.split())
    if 300 <= word_count <= 1200:
        score += 10
    elif word_count < 300:
        suggestions.append("Your resume looks short — add more detail on projects and impact.")
        score += 4
    else:
        suggestions.append("Your resume is lengthy — tighten it to 1-2 pages for ATS and recruiter readability.")
        score += 6

    score = round(min(score, 100), 1)
    if not suggestions:
        suggestions.append("Strong resume! Consider tailoring keywords per job description before each application.")

    return {
        "ats_score": score,
        "detected_skills": detected,
        "missing_skills": missing,
        "suggestions": suggestions,
    }
