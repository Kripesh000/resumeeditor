import pytest
from datetime import timedelta
from auth import create_access_token, get_current_user
from fastapi import HTTPException
from jose import jwt
import auth
from unittest.mock import patch, MagicMock, AsyncMock

def test_create_access_token_with_delta():
    data = {"sub": "test@example.com"}
    token = create_access_token(data, expires_delta=timedelta(minutes=30))
    decoded = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
    assert decoded["sub"] == "test@example.com"

@pytest.mark.asyncio
async def test_get_current_user_invalid_token():
    # 1. JWTError
    with pytest.raises(HTTPException) as exc1:
        await get_current_user(token="invalid.token.here")
    assert exc1.value.status_code == 401

    # 2. Valid token but no sub (email)
    token_no_sub = jwt.encode({"other": "data"}, auth.SECRET_KEY, algorithm=auth.ALGORITHM)
    with pytest.raises(HTTPException) as exc2:
        await get_current_user(token=token_no_sub)
    assert exc2.value.status_code == 401

@pytest.mark.asyncio
async def test_get_current_user_not_in_db(mocker):
    # Valid token, but user not found in DB
    token = create_access_token({"sub": "not_in_db@example.com"})
    
    from contextlib import asynccontextmanager
    class FakeCursor:
        async def fetchone(self):
            return None
    
    class FakeDB:
        def execute(self, *args, **kwargs):
            @asynccontextmanager
            async def ctx():
                yield FakeCursor()
            return ctx()
        
        async def close(self):
            pass
            
    mocker.patch("auth.get_db_connection", return_value=FakeDB())
    
    with pytest.raises(HTTPException) as exc3:
        await get_current_user(token=token)
    assert exc3.value.status_code == 401
