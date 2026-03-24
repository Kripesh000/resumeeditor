import aiosqlite
from config import settings

async def init_db():
    async with aiosqlite.connect(settings.DATABASE_URL) as db:
        # Create Users table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                hashed_password TEXT NOT NULL
            )
        """)
        
        # Create Resumes table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS resumes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL, -- This will store the ResumeContent as a JSON string
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        """)

        # Create Templates table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS templates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT NOT NULL,
            source TEXT,
            structure TEXT, -- JSON structure of blocks
            config TEXT,    -- JSON theme/style config
            base_template_id TEXT,
            is_public BOOLEAN DEFAULT FALSE,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
        """)
        
        await db.commit()

async def get_db_connection():
    db = await aiosqlite.connect(settings.DATABASE_URL)
    db.row_factory = aiosqlite.Row
    return db
