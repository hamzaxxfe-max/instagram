import pytest

@pytest.mark.asyncio
async def test_get_profile(client):
    reg = await client.post("/api/register", json={"username": "profuser", "email": "prof@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    res = await client.get("/api/users/profuser", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["username"] == "profuser"

@pytest.mark.asyncio
async def test_follow_user(client):
    await client.post("/api/register", json={"username": "follower1", "email": "f1@test.com", "password": "password123"})
    reg2 = await client.post("/api/register", json={"username": "followee1", "email": "f2@test.com", "password": "password123"})
    token2 = reg2.json()["access_token"]
    res = await client.post("/api/users/follower1/follow", headers={"Authorization": f"Bearer {token2}"})
    assert res.status_code == 204
    prof = await client.get("/api/users/follower1", headers={"Authorization": f"Bearer {token2}"})
    assert prof.json()["follower_count"] == 1

@pytest.mark.asyncio
async def test_search_users(client):
    await client.post("/api/register", json={"username": "searchme", "email": "search@test.com", "password": "password123"})
    reg = await client.post("/api/register", json={"username": "searcher", "email": "src@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    res = await client.get("/api/search?q=search", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert len(res.json()) > 0
