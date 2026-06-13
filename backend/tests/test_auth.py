import pytest

@pytest.mark.asyncio
async def test_register(client):
    res = await client.post("/api/register", json={"username": "testuser", "email": "test@test.com", "password": "password123"})
    assert res.status_code == 201
    data = res.json()
    assert data["username"] == "testuser"
    assert "access_token" in data

@pytest.mark.asyncio
async def test_register_duplicate(client):
    await client.post("/api/register", json={"username": "dupuser", "email": "dup@test.com", "password": "password123"})
    res = await client.post("/api/register", json={"username": "dupuser", "email": "dup@test.com", "password": "password123"})
    assert res.status_code == 409

@pytest.mark.asyncio
async def test_login(client):
    await client.post("/api/register", json={"username": "loginuser", "email": "login@test.com", "password": "password123"})
    res = await client.post("/api/login", json={"username": "loginuser", "password": "password123"})
    assert res.status_code == 200
    assert "access_token" in res.json()

@pytest.mark.asyncio
async def test_login_wrong_password(client):
    await client.post("/api/register", json={"username": "badpw", "email": "badpw@test.com", "password": "password123"})
    res = await client.post("/api/login", json={"username": "badpw", "password": "wrongpassword"})
    assert res.status_code == 401
