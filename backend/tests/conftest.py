import io
from PIL import Image
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from app.main import app
from app.db import Base, get_db

TEST_DB_URL = "sqlite+aiosqlite:///./test.db"

def fake_jpg() -> io.BytesIO:
    buf = io.BytesIO()
    Image.new("RGB", (100, 100), color="red").save(buf, "JPEG")
    buf.seek(0)
    return buf

@pytest_asyncio.fixture(scope="session", loop_scope="session")
async def engine():
    e = create_async_engine(TEST_DB_URL, echo=False)
    async with e.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield e
    async with e.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await e.dispose()

@pytest_asyncio.fixture
async def db(engine):
    session_local = async_sessionmaker(engine, expire_on_commit=False)
    async with session_local() as session:
        yield session

@pytest_asyncio.fixture
async def client(db):
    app.dependency_overrides[get_db] = lambda: db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()
