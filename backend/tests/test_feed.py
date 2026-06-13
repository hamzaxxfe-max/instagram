import pytest
from .conftest import fake_jpg

@pytest.mark.asyncio
async def test_feed(client):
    reg = await client.post("/api/register", json={"username": "feeduser", "email": "feed@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    await client.post("/api/posts", data={"caption": "post1"}, files={"file": ("test.jpg", fake_jpg(), "image/jpeg")}, headers={"Authorization": f"Bearer {token}"})
    res = await client.get("/api/feed", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert len(data["posts"]) == 1
    assert data["posts"][0]["caption"] == "post1"

@pytest.mark.asyncio
async def test_explore(client):
    reg = await client.post("/api/register", json={"username": "explorer", "email": "exp@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    res = await client.get("/api/explore", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
