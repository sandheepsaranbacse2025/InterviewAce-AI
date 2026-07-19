"""
Thin, swappable AI provider wrapper.

If OPENAI_API_KEY is set, real calls are made to OpenAI's chat completion
API. Otherwise the service falls back to a deterministic rule-based
interviewer so the whole HR Interview module remains fully functional and
demoable without any paid API key. Swap `_call_openai` for another
provider's SDK to change providers app-wide.
"""
import json
import random

from app.core.config import settings

_FALLBACK_QUESTIONS = {
    "hr": [
        "Tell me about yourself and what draws you to this role.",
        "Describe a time you handled conflict within a team.",
        "What's your biggest professional weakness, and how are you addressing it?",
        "Why do you want to work at our company specifically?",
        "Tell me about a project you're most proud of and why.",
    ],
    "behavioral": [
        "Describe a situation where you had to meet a tight deadline.",
        "Tell me about a time you failed and what you learned.",
        "How do you prioritize tasks when everything feels urgent?",
        "Give an example of when you took initiative without being asked.",
    ],
    "technical": [
        "Walk me through how you'd design a URL shortening service.",
        "Explain the difference between SQL and NoSQL, and when you'd use each.",
        "How would you optimize a slow database query?",
        "Describe your approach to debugging a production incident.",
    ],
}


def _client():
    if not settings.OPENAI_API_KEY:
        return None
    from openai import OpenAI
    return OpenAI(api_key=settings.OPENAI_API_KEY)


def get_next_interview_message(mode: str, role_target: str | None, history: list[dict]) -> str:
    """Return the interviewer's next message given the running transcript."""
    client = _client()
    if client is None:
        pool = _FALLBACK_QUESTIONS.get(mode, _FALLBACK_QUESTIONS["hr"])
        asked = {h["content"] for h in history if h["role"] == "assistant"}
        remaining = [q for q in pool if q not in asked]
        if not remaining:
            return "Thanks — that's all my questions for this session. Click 'Finish Interview' to get your feedback."
        return random.choice(remaining)

    system_prompt = (
        f"You are a professional {mode} interviewer for the role of "
        f"{role_target or 'Software Engineer'}. Ask one thoughtful question at a time, "
        "acknowledge the candidate's previous answer briefly, then ask a natural follow-up "
        "or a new question. Keep responses under 60 words. Do not break character."
    )
    messages = [{"role": "system", "content": system_prompt}] + history
    resp = client.chat.completions.create(
        model=settings.OPENAI_MODEL, messages=messages, max_tokens=150, temperature=0.7,
    )
    return resp.choices[0].message.content.strip()


def evaluate_interview(mode: str, transcript: list[dict]) -> dict:
    """Score the completed interview on communication / confidence / technical axes."""
    client = _client()
    candidate_turns = [t["content"] for t in transcript if t["role"] == "user"]

    if client is None:
        # Deterministic offline heuristic: reward answer length/detail & vocabulary variety.
        if not candidate_turns:
            return {
                "communication_score": 0, "confidence_score": 0, "technical_score": 0,
                "overall_feedback": "No answers were recorded for this session.",
            }
        avg_len = sum(len(t.split()) for t in candidate_turns) / len(candidate_turns)
        unique_words = len({w.lower() for t in candidate_turns for w in t.split()})
        communication = min(100, 40 + avg_len * 1.5)
        confidence = min(100, 50 + (unique_words / max(len(candidate_turns), 1)) * 2)
        technical = min(100, 45 + avg_len * 1.2) if mode == "technical" else min(100, 50 + avg_len)
        feedback = (
            f"You answered {len(candidate_turns)} question(s) with an average of {avg_len:.0f} words. "
            "Aim for concrete examples (STAR method) and quantify impact where possible. "
            "Practicing concise, structured answers will boost your communication score further."
        )
        return {
            "communication_score": round(communication, 1),
            "confidence_score": round(confidence, 1),
            "technical_score": round(technical, 1),
            "overall_feedback": feedback,
        }

    system_prompt = (
        "You are an expert interview coach. Given a transcript, score the candidate 0-100 on "
        "communication, confidence, and technical_depth, and give 2-3 sentences of overall_feedback. "
        "Respond ONLY with strict JSON: "
        '{"communication_score": number, "confidence_score": number, "technical_score": number, "overall_feedback": string}'
    )
    transcript_text = "\n".join(f"{t['role']}: {t['content']}" for t in transcript)
    resp = client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": transcript_text},
        ],
        max_tokens=300,
        temperature=0.3,
    )
    try:
        data = json.loads(resp.choices[0].message.content)
    except (json.JSONDecodeError, TypeError):
        data = {
            "communication_score": 60, "confidence_score": 60, "technical_score": 60,
            "overall_feedback": "Evaluation parsing failed; showing baseline scores.",
        }
    return data
