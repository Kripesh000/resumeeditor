import os
import pytest
import asyncio
import aiosqlite

# Set dummy secret key for testing before any imports that use Settings
os.environ["SECRET_KEY"] = "test-secret-key"

from httpx import AsyncClient, ASGITransport
from main import app
from database import get_db_connection
from config import settings
import os

import uuid

@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture
async def test_db_name():
    # Create a unique database file for this specific test
    db_name = f"test_{uuid.uuid4().hex}.db"
    
    async with aiosqlite.connect(db_name) as db:
        await db.execute("DROP TABLE IF EXISTS resumes")
        await db.execute("DROP TABLE IF EXISTS users")
        await db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                hashed_password TEXT NOT NULL
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS resumes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS templates (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                name TEXT NOT NULL,
                source TEXT,
                structure TEXT,
                config TEXT,
                base_template_id TEXT,
                is_public BOOLEAN DEFAULT FALSE,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        """)
        await db.commit()
    
    yield db_name
    
    # Teardown: Remove the unique database file
    if os.path.exists(db_name):
        try:
            os.remove(db_name)
        except:
            pass

@pytest.fixture
async def client(test_db_name):
    # CRITICAL: Monkeypatch the global settings object so even init_db uses the test DB
    old_db_url = settings.DATABASE_URL
    settings.DATABASE_URL = test_db_name

    # Dynamic override for dependencies
    async def override_get_db_connection():
        db = await aiosqlite.connect(test_db_name)
        db.row_factory = aiosqlite.Row
        return db

    app.dependency_overrides[get_db_connection] = override_get_db_connection
    
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    
    # Restore original settings and clear overrides
    app.dependency_overrides.clear()
    settings.DATABASE_URL = old_db_url
