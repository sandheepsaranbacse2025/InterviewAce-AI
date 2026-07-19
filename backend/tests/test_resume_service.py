from app.services.resume_service import compute_ats_score, detect_skills


def test_detect_skills_finds_known_terms():
    text = "Experienced with Python, React, Docker and PostgreSQL for backend systems."
    skills = detect_skills(text)
    assert "python" in skills
    assert "react" in skills
    assert "docker" in skills


def test_ats_score_rewards_complete_resume():
    text = """
    John Doe
    john.doe@example.com
    +1 555 123 4567

    Experience
    Software Engineer at TechCorp - improved API latency by 40% and led a team of 5 engineers,
    increasing throughput 3x using Python, React, SQL, Docker and REST API design.

    Education
    B.Tech Computer Science, State University

    Projects
    Built a microservices platform using Python, Docker, and PostgreSQL.

    Skills
    Python, React, SQL, Docker, Git, REST API
    """ * 3
    result = compute_ats_score(text, "software engineer")
    assert result["ats_score"] > 50
    assert "python" in result["detected_skills"]


def test_ats_score_flags_missing_contact_info():
    text = "Skills: Python, SQL. Experience: worked on some projects."
    result = compute_ats_score(text)
    assert any("email" in s.lower() for s in result["suggestions"])
