def test_health_check(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_register_and_login(client):
    resp = client.post("/api/v1/auth/register", json={
        "full_name": "Jane Doe", "email": "jane@example.com", "password": "SecurePass1",
    })
    assert resp.status_code == 201
    assert "access_token" in resp.json()

    resp = client.post("/api/v1/auth/login", json={"email": "jane@example.com", "password": "SecurePass1"})
    assert resp.status_code == 200
    assert "access_token" in resp.json()


def test_register_duplicate_email_fails(client):
    client.post("/api/v1/auth/register", json={
        "full_name": "Dup User", "email": "dup@example.com", "password": "SecurePass1",
    })
    resp = client.post("/api/v1/auth/register", json={
        "full_name": "Dup User 2", "email": "dup@example.com", "password": "SecurePass1",
    })
    assert resp.status_code == 409


def test_login_wrong_password_fails(client):
    client.post("/api/v1/auth/register", json={
        "full_name": "Bob", "email": "bob@example.com", "password": "SecurePass1",
    })
    resp = client.post("/api/v1/auth/login", json={"email": "bob@example.com", "password": "WrongPass"})
    assert resp.status_code == 401


def test_me_requires_auth(client):
    resp = client.get("/api/v1/auth/me")
    assert resp.status_code == 401


def test_me_with_token(client, auth_headers):
    resp = client.get("/api/v1/auth/me", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["email"] == "test@example.com"
