import pytest
from httpx import AsyncClient
from main import app, init_db
import json
import os
from tests.test_api import auth_headers

@pytest.mark.asyncio
async def test_init_db():
    # Calling init_db directly to hit lines in database.py
    await init_db()

@pytest.mark.asyncio
async def test_render_highlights_and_bullets(client):
    headers = await auth_headers(client, "coverage@example.com")
    payload = {
        "personal": {"name": "Test User"},
        "sections": [
            {
                "id": 1,
                "type": "experience",
                "title": "Exp",
                "items": [
                    {
                        "organization": "Org",
                        "highlights": ["**bold**"],
                        "bullets": ["*italic*"]
                    }
                ]
            }
        ],
        "template_name": "modern_serif",
        "source_override": "{{ sections[0].items[0].highlights[0] }} {{ sections[0].items[0].bullets[0] }}"
    }
    response = await client.post("/api/render?debug=true", json=payload, headers=headers)
    assert response.status_code == 200
    latex = response.json()["latex_content"]
    assert "\\textbf{bold}" in latex
    assert "\\textit{italic}" in latex

@pytest.mark.asyncio
async def test_render_with_source_override(client):
    headers = await auth_headers(client, "cov2@example.com")
    payload = {
        "personal": {"name": "Test"},
        "sections": [],
        "source_override": "OVERRIDDEN: {{ personal.name }}"
    }
    response = await client.post("/api/render?debug=true", json=payload, headers=headers)
    assert response.status_code == 200
    latex = response.json()["latex_content"]
    assert "OVERRIDDEN: Test" in latex

@pytest.mark.asyncio
async def test_render_invalid_template(client):
    headers = await auth_headers(client, "cov3@example.com")
    payload = {
        "personal": {"name": "Test"},
        "sections": [],
        "template_name": "does_not_exist"
    }
    response = await client.post("/api/render?debug=true", json=payload, headers=headers)
    assert response.status_code == 404
    assert response.json()["detail"] == "Template not found"

@pytest.mark.asyncio
async def test_render_with_structure_and_sources(client):
    headers = await auth_headers(client, "cov4@example.com")
    payload = {
        "personal": {"name": "Test"},
        "sections": [
            {"id": 1, "type": "experience", "title": "Exp", "items": []}
        ],
        "structure": {
            "main": ["header", "experience"],
            "sources": {
                "experience": "CUSTOM_EXPERIENCE_BLOCK"
            }
        }
    }
    response = await client.post("/api/render?debug=true", json=payload, headers=headers)
    assert response.status_code == 200
    latex = response.json()["latex_content"]
    assert "CUSTOM_EXPERIENCE_BLOCK" in latex

@pytest.mark.asyncio
async def test_render_block_missing_section(client):
    headers = await auth_headers(client, "cov5@example.com")
    # Tests line 425: missing section data should be skipped
    payload = {
        "personal": {"name": "Test"},
        "sections": [],
        "structure": {
            "main": ["header", "missing_section"]
        }
    }
    response = await client.post("/api/render?debug=true", json=payload, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_render_broken_block_template(client):
    headers = await auth_headers(client, "cov6@example.com")
    # Tests exception handling during block render
    payload = {
        "personal": {"name": "Test"},
        "sections": [
            {"id": 1, "type": "broken", "title": "Broken", "items": [{"description": "test"}]}
        ],
        "structure": {
            "main": ["header", "broken"],
            "sources": {
                "broken": "{{ 1/0 }}" # Division by zero in jinja2 causes exception
            }
        }
    }
    response = await client.post("/api/render?debug=true", json=payload, headers=headers)
    assert response.status_code == 200
    latex = response.json()["latex_content"]
    assert "\\section*{Broken}" in latex  # Fallback content

@pytest.mark.asyncio
async def test_render_database_custom_template_nos_structure(client):
    headers = await auth_headers(client, "cov7@example.com")
    # 1. Create a custom template without structure
    create_payload = {
        "name": "Custom No Structure",
        "source": "CUSTOM_DB_TEMPLATE: {{ personal.name }}",
        "is_public": False
    }
    res = await client.post("/api/templates", json=create_payload, headers=headers)
    template_id = res.json()["id"]

    # 2. Render using this template
    render_payload = {
        "personal": {"name": "Test DB Custom"},
        "sections": [],
        "template_name": str(template_id)
    }
    res2 = await client.post("/api/render?debug=true", json=render_payload, headers=headers)
    assert res2.status_code == 200
    latex = res2.json()["latex_content"]
    assert "CUSTOM_DB_TEMPLATE: Test DB Custom" in latex

@pytest.mark.asyncio
async def test_render_tectonic_success_and_failure(client, mocker):
    headers = await auth_headers(client, "cov8@example.com")
    payload = {
        "personal": {"name": "Test PDF"},
        "sections": [],
        "template_name": "modern_serif"
    }
    
    # Mock subprocess.run to simulate success and avoid actually running tectonic
    mock_run = mocker.patch("subprocess.run")
    mock_run.return_value.returncode = 0
    mock_run.return_value.stderr = ""
    
    # Mock os.path.exists for the generated PDF
    mocker.patch("os.path.exists", return_value=True)
    
    # Also mock FileResponse to just return a dummy successfully
    mocker.patch("main.FileResponse", return_value={"status": "pdf generated"})
    
    response = await client.post("/api/render", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json() == {"status": "pdf generated"}
    
    # Now simulate failure
    mocker.patch("os.path.exists", return_value=False)
    mock_run.return_value.stderr = "Tectonic compilation error"
    
    response_fail = await client.post("/api/render", json=payload, headers=headers)
    assert response_fail.status_code == 500
    assert "Tectonic compilation error" in response_fail.json()["detail"]

@pytest.mark.asyncio
async def test_lifespan_logic():
    # Test line 23-24 in main.py by calling the lifespan context manager directly
    from main import lifespan
    from unittest.mock import MagicMock
    app_mock = MagicMock()
    async with lifespan(app_mock):
        pass

@pytest.mark.asyncio
async def test_render_cleanup_error(client, mocker):
    headers = await auth_headers(client, "cov9@example.com")
    payload = {
        "personal": {"name": "Test Cleanup"},
        "sections": [],
        "template_name": "modern_serif"
    }
    
    # Mock subprocess.run to succeed
    mocker.patch("subprocess.run").return_value.returncode = 0
    mocker.patch("os.path.exists", return_value=True)
    mocker.patch("main.FileResponse", return_value={"status": "ok"})
    
    # Mock shutil.rmtree to raise an exception inside the cleanup task
    import shutil
    mocker.patch("shutil.rmtree", side_effect=Exception("Cleanup fail"))
    
    # Trigger render - the background task will hit lines 497-498
    response = await client.post("/api/render", json=payload, headers=headers)
    assert response.status_code == 200
    
    # We don't need to call it manually, it's triggered by the background task
    # and the output shows it was hit.

@pytest.mark.asyncio
async def test_render_generic_exception(client, mocker):
    headers = await auth_headers(client, "cov10@example.com")
    payload = {
        "personal": {"name": "Test Generic Error"},
        "sections": [],
        "template_name": "modern_serif"
    }
    
    # Mock subprocess.run to raise a generic Exception (tests lines 536-541)
    mocker.patch("subprocess.run", side_effect=Exception("Uncaught error"))
    
    response = await client.post("/api/render", json=payload, headers=headers)
    assert response.status_code == 500
    assert "Render error: Uncaught error" in response.json()["detail"]

@pytest.mark.asyncio
async def test_render_missing_section_data_in_structure(client):
    headers = await auth_headers(client, "cov11@example.com")
    # This hits line 435: block_id in structure but not in processed_sections items
    payload = {
        "personal": {"name": "Test Missing Section"},
        "sections": [
            {"id": 1, "type": "experience", "title": "Exp", "items": []}
        ],
        "structure": {
            "main": ["header", "non_existent_type"]
        }
    }
    response = await client.post("/api/render?debug=true", json=payload, headers=headers)
    assert response.status_code == 200
    latex = response.json()["latex_content"]
    assert "non_existent_type" not in latex
