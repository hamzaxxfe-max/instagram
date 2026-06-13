import pytest
from .conftest import fake_jpg

@pytest.mark.asyncio
async def test_create_post(client):
    reg = await client.post("/api/register", json={"username": "poster", "email": "poster@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    files = {"file": ("test.jpg", fake_jpg(), "image/jpeg")}
    res = await client.post("/api/posts", data={"caption": "test caption"}, files=files, headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 201
    data = res.json()
    assert data["caption"] == "test caption"
    assert data["image_url"] is not None

@pytest.mark.asyncio
async def test_get_post(client):
    reg = await client.post("/api/register", json={"username": "getter", "email": "getter@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    create = await client.post("/api/posts", data={"caption": "get me"}, files={"file": ("test.jpg", fake_jpg(), "image/jpeg")}, headers={"Authorization": f"Bearer {token}"})
    post_id = create.json()["id"]
    res = await client.get(f"/api/posts/{post_id}", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["caption"] == "get me"

@pytest.mark.asyncio
async def test_like_unlike_post(client):
    reg = await client.post("/api/register", json={"username": "liker", "email": "liker@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    create = await client.post("/api/posts", data={}, files={"file": ("test.jpg", fake_jpg(), "image/jpeg")}, headers={"Authorization": f"Bearer {token}"})
    post_id = create.json()["id"]
    res = await client.post(f"/api/posts/{post_id}/like", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 204
    get = await client.get(f"/api/posts/{post_id}", headers={"Authorization": f"Bearer {token}"})
    assert get.json()["like_count"] == 1
    res = await client.delete(f"/api/posts/{post_id}/like", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 204
    get = await client.get(f"/api/posts/{post_id}", headers={"Authorization": f"Bearer {token}"})
    assert get.json()["like_count"] == 0

@pytest.mark.asyncio
async def test_delete_post(client):
    reg = await client.post("/api/register", json={"username": "deleter", "email": "deleter@test.com", "password": "password123"})
    token = reg.json()["access_token"]
    create = await client.post("/api/posts", data={}, files={"file": ("test.jpg", fake_jpg(), "image/jpeg")}, headers={"Authorization": f"Bearer {token}"})
    post_id = create.json()["id"]
    res = await client.delete(f"/api/posts/{post_id}", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 204
