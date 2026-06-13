from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import settings

kw = {}
if settings.DATABASE_URL.startswith("postgresql"):
    kw["pool_size"] = 20
    kw["max_overflow"] = 10
engine = create_async_engine(settings.DATABASE_URL, **kw)
async_session = async_sessionmaker(engine, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with async_session() as session:
        yield session
