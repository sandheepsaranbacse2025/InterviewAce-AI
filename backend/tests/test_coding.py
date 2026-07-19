import uuid

from app.core.database import SessionLocal
from app.models.models import CodingProblem, DifficultyLevel, TestCase


def _create_sample_problem():
    db = SessionLocal()
    problem = CodingProblem(
        title="Add Two Numbers", slug=f"add-two-numbers-test-{uuid.uuid4().hex[:8]}", difficulty=DifficultyLevel.EASY,
        topic="math", description="Read two integers and print their sum.",
        starter_code="a,b=map(int,input().split())\nprint(a+b)",
        sample_input="2 3", sample_output="5",
    )
    db.add(problem)
    db.flush()
    db.add(TestCase(problem_id=problem.id, input_data="2 3", expected_output="5"))
    db.add(TestCase(problem_id=problem.id, input_data="10 20", expected_output="30"))
    db.commit()
    problem_id = problem.id
    db.close()
    return problem_id


def test_list_problems_empty_or_seeded(client):
    resp = client.get("/api/v1/coding/problems")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_get_problem_not_found(client):
    resp = client.get("/api/v1/coding/problems/does-not-exist")
    assert resp.status_code == 404


def test_submit_correct_solution(client, auth_headers):
    problem_id = _create_sample_problem()
    resp = client.post("/api/v1/coding/submit", headers=auth_headers, json={
        "problem_id": problem_id,
        "code": "a,b=map(int,input().split())\nprint(a+b)",
        "language": "python",
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "accepted"
    assert data["passed_tests"] == data["total_tests"] == 2


def test_submit_wrong_solution(client, auth_headers):
    problem_id = _create_sample_problem()
    resp = client.post("/api/v1/coding/submit", headers=auth_headers, json={
        "problem_id": problem_id,
        "code": "a,b=map(int,input().split())\nprint(a-b)",
        "language": "python",
    })
    assert resp.status_code == 201
    assert resp.json()["status"] == "wrong_answer"


def test_submit_requires_auth(client):
    resp = client.post("/api/v1/coding/submit", json={"problem_id": "x", "code": "pass"})
    assert resp.status_code == 401
