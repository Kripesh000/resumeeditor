import pytest
import json


# --- Helper: register + login and return headers ---
async def auth_headers(client, email="testuser@example.com", password="testpassword"):
    await client.post("/api/auth/register", json={"email": email, "password": password})
    login_resp = await client.post("/api/auth/login", data={"username": email, "password": password})
    token = login_resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def make_resume_payload(title="My Resume", name="Jane Doe", email="jane@example.com"):
    return {
        "title": title,
        "content": {
            "personal": {
                "name": name,
                "email": email,
                "phone": "+1 555 1234",
                "location": "New York, NY"
            },
            "sections": [
                {
                    "id": 1,
                    "title": "Experience",
                    "type": "experience",
                    "items": [
                        {
                            "organization": "Tech Corp",
                            "role": "Senior Engineer",
                            "date": "2020 -- Present",
                            "location": "NYC",
                            "bullets": ["Built scalable APIs", "Led a team of 5"]
                        }
                    ]
                },
                {
                    "id": 2,
                    "title": "Skills",
                    "type": "skills",
                    "items": [
                        {"label": "Languages", "list": ["Python", "TypeScript", "Rust"]}
                    ]
                }
            ]
        }
    }


# ============================================================
# Auth Tests
# ============================================================

@pytest.mark.asyncio
async def test_register_and_login(client):
    response = await client.post("/api/auth/register", json={
        "email": "authuser@example.com",
        "password": "testpassword"
    })
    assert response.status_code == 200
    assert response.json()["status"] == "success"

    # Duplicate registration should fail
    response = await client.post("/api/auth/register", json={
        "email": "authuser@example.com",
        "password": "testpassword"
    })
    assert response.status_code == 400

    # Login
    response = await client.post("/api/auth/login", data={
        "username": "authuser@example.com",
        "password": "testpassword"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_login_wrong_password(client):
    await client.post("/api/auth/register", json={
        "email": "wrongpw@example.com",
        "password": "correct"
    })
    response = await client.post("/api/auth/login", data={
        "username": "wrongpw@example.com",
        "password": "incorrect"
    })
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_login_nonexistent_user(client):
    response = await client.post("/api/auth/login", data={
        "username": "nobody@example.com",
        "password": "anything"
    })
    assert response.status_code == 401


# ============================================================
# Resume CRUD Tests
# ============================================================

@pytest.mark.asyncio
async def test_resume_crud(client):
    headers = await auth_headers(client, "crud@example.com")
    payload = make_resume_payload("Software Engineer Resume")

    # Create
    response = await client.post("/api/resumes", json=payload, headers=headers)
    assert response.status_code == 200
    resume_id = response.json()["id"]

    # List
    response = await client.get("/api/resumes", headers=headers)
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "Software Engineer Resume"

    # Get Single
    response = await client.get(f"/api/resumes/{resume_id}", headers=headers)
    assert response.status_code == 200
    assert response.json()["title"] == "Software Engineer Resume"
    assert response.json()["content"]["personal"]["name"] == "Jane Doe"

    # Update
    updated = make_resume_payload("Senior Engineer Resume")
    response = await client.put(f"/api/resumes/{resume_id}", json=updated, headers=headers)
    assert response.status_code == 200

    # Verify update
    response = await client.get(f"/api/resumes/{resume_id}", headers=headers)
    assert response.json()["title"] == "Senior Engineer Resume"

    # Delete
    response = await client.delete(f"/api/resumes/{resume_id}", headers=headers)
    assert response.status_code == 200

    # Verify deletion
    response = await client.get(f"/api/resumes/{resume_id}", headers=headers)
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_get_nonexistent_resume(client):
    headers = await auth_headers(client, "noexist@example.com")
    response = await client.get("/api/resumes/99999", headers=headers)
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_update_nonexistent_resume(client):
    headers = await auth_headers(client, "noupdate@example.com")
    payload = make_resume_payload()
    response = await client.put("/api/resumes/99999", json=payload, headers=headers)
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_delete_nonexistent_resume(client):
    headers = await auth_headers(client, "nodelete@example.com")
    response = await client.delete("/api/resumes/99999", headers=headers)
    assert response.status_code == 404


# ============================================================
# Authorization / Isolation Tests
# ============================================================

@pytest.mark.asyncio
async def test_unauthorized_access(client):
    h1 = await auth_headers(client, "u1@example.com", "p")
    h2 = await auth_headers(client, "u2@example.com", "p")

    # u1 creates a resume
    payload = make_resume_payload("U1 Resume")
    r1 = await client.post("/api/resumes", json=payload, headers=h1)
    assert r1.status_code == 200
    rid = r1.json()["id"]

    # u2 cannot access u1's resume
    assert (await client.get(f"/api/resumes/{rid}", headers=h2)).status_code == 404
    assert (await client.put(f"/api/resumes/{rid}", json=payload, headers=h2)).status_code == 404
    assert (await client.delete(f"/api/resumes/{rid}", headers=h2)).status_code == 404

    # u2 sees empty list
    resp = await client.get("/api/resumes", headers=h2)
    assert resp.status_code == 200
    assert len(resp.json()) == 0


@pytest.mark.asyncio
async def test_unauthenticated_access(client):
    """Requests without a token should be rejected."""
    response = await client.get("/api/resumes")
    assert response.status_code in [401, 403, 422]


# ============================================================
# Content Library Tests
# ============================================================

@pytest.mark.asyncio
async def test_content_library(client):
    headers = await auth_headers(client, "libuser@example.com")

    resume1 = {
        "title": "Resume 1",
        "content": {
            "personal": {"name": "Bob", "email": "bob@example.com"},
            "sections": [
                {"id": 1, "title": "Exp", "type": "experience",
                 "items": [{"organization": "A", "role": "Dev", "bullets": []}]}
            ]
        }
    }
    resume2 = {
        "title": "Resume 2",
        "content": {
            "personal": {"name": "Bob", "email": "bob@example.com"},
            "sections": [
                {"id": 1, "title": "Exp", "type": "experience",
                 "items": [{"organization": "B", "role": "Lead", "bullets": []}]},
                {"id": 2, "title": "Exp", "type": "experience",
                 "items": [{"organization": "A", "role": "Dev", "bullets": []}]}  # Duplicate
            ]
        }
    }
    await client.post("/api/resumes", json=resume1, headers=headers)
    await client.post("/api/resumes", json=resume2, headers=headers)

    response = await client.get("/api/content-library", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data["sections"]) == 1
    assert len(data["sections"][0]["items"]) == 2


@pytest.mark.asyncio
async def test_content_library_multiple_types(client):
    """Library should group items by section type."""
    headers = await auth_headers(client, "libmulti@example.com")

    resume = {
        "title": "Full Resume",
        "content": {
            "personal": {"name": "Alice", "email": "alice@example.com"},
            "sections": [
                {"id": 1, "title": "Exp", "type": "experience",
                 "items": [{"organization": "X", "role": "Eng", "bullets": []}]},
                {"id": 2, "title": "Skills", "type": "skills",
                 "items": [{"label": "Lang", "list": ["Python"]}]}
            ]
        }
    }
    await client.post("/api/resumes", json=resume, headers=headers)

    response = await client.get("/api/content-library", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data["sections"]) == 2


# ============================================================
# Template CRUD Tests
# ============================================================

@pytest.mark.asyncio
async def test_template_crud(client):
    headers = await auth_headers(client, "tpluser@example.com")

    # List templates (should include system templates at minimum)
    response = await client.get("/api/templates", headers=headers)
    assert response.status_code == 200
    templates = response.json()
    system_ids = [t["id"] for t in templates if t.get("is_system")]
    assert "modern_serif" in system_ids
    assert "minimalist_sans" in system_ids

    # Create a custom template
    tpl_payload = {
        "name": "My Custom",
        "source": "\\documentclass{article}\\begin{document}Hello\\end{document}",
        "base_template_id": "modern_serif",
        "is_public": False
    }
    response = await client.post("/api/templates", json=tpl_payload, headers=headers)
    assert response.status_code == 200
    tpl_id = response.json()["id"]

    # Get the custom template
    response = await client.get(f"/api/templates/{tpl_id}", headers=headers)
    assert response.status_code == 200
    assert response.json()["name"] == "My Custom"

    # Update the custom template
    updated_payload = {
        "name": "Updated Custom",
        "source": "\\documentclass{article}\\begin{document}Updated\\end{document}",
        "is_public": False
    }
    response = await client.put(f"/api/templates/{tpl_id}", json=updated_payload, headers=headers)
    assert response.status_code == 200

    # List again — should have the custom template
    response = await client.get("/api/templates", headers=headers)
    user_templates = [t for t in response.json() if not t.get("is_system")]
    assert len(user_templates) == 1
    assert user_templates[0]["name"] == "Updated Custom"


@pytest.mark.asyncio
async def test_get_system_template(client):
    headers = await auth_headers(client, "systpl@example.com")

    response = await client.get("/api/templates/modern_serif", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["is_system"] is True
    assert "source" in data
    assert len(data["source"]) > 0


@pytest.mark.asyncio
async def test_get_nonexistent_template(client):
    headers = await auth_headers(client, "notpl@example.com")
    response = await client.get("/api/templates/99999", headers=headers)
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_template_with_structure(client):
    """Test creating a template with structure and config JSON."""
    headers = await auth_headers(client, "structpl@example.com")

    tpl = {
        "name": "Structured Template",
        "structure": {"main": ["header", "experience", "skills"]},
        "config": {"primary_color": "#FF0000", "font_family": "inter"},
        "is_public": False
    }
    response = await client.post("/api/templates", json=tpl, headers=headers)
    assert response.status_code == 200


# ============================================================
# Blocks Endpoint Tests
# ============================================================

@pytest.mark.asyncio
async def test_blocks_endpoint(client):
    response = await client.get("/api/blocks")
    assert response.status_code == 200
    data = response.json()
    # Should contain at least our known blocks
    assert "header" in data
    assert "experience" in data
    assert "education" in data
    assert "skills" in data
    assert "base" in data
    # Each block should have non-empty content
    for block_id, content in data.items():
        assert len(content) > 0


# ============================================================
# md_to_latex Unit Tests
# ============================================================

def test_md_to_latex_bold():
    from main import md_to_latex
    assert "\\textbf{bold}" in md_to_latex("**bold**")


def test_md_to_latex_italic():
    from main import md_to_latex
    assert "\\textit{italic}" in md_to_latex("*italic*")


def test_md_to_latex_mixed():
    from main import md_to_latex
    result = md_to_latex("**bold** and *italic*")
    assert "\\textbf{bold}" in result
    assert "\\textit{italic}" in result


def test_md_to_latex_empty():
    from main import md_to_latex
    assert md_to_latex("") == ""
    assert md_to_latex(None) == ""


def test_md_to_latex_plain():
    from main import md_to_latex
    assert md_to_latex("plain text") == "plain text"


# ============================================================
# Root Endpoint Test
# ============================================================

@pytest.mark.asyncio
async def test_root(client):
    response = await client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "Hello from FastAPI"


@pytest.mark.asyncio
async def test_section_sync_and_order(client):
    headers = await auth_headers(client, email="syncuser@example.com")
    # 1. Create a custom template with a fixed structure
    tpl_payload = {
        "name": "Order Test Template",
        "base_template_id": "modern_serif",
        "structure": {"main": ["header", "experience"]}, # Fixed structure missing 'education'
        "config": {"primary_color": "#000000", "font_family": "inter"}
    }
    response = await client.post(
        "/api/templates",
        json=tpl_payload,
        headers=headers
    )
    assert response.status_code == 200
    tpl_id = response.json()["id"]

    # 2. Render with an extra section ('education') and custom order (education first)
    # Use ?debug=true to get LaTeX instead of PDF for easier testing
    render_payload = {
        "personal": {"name": "Test User"},
        "sections": [
            {"id": "s1", "type": "education", "title": "My Education", "items": [{"institution": "Uni"}]},
            {"id": "s2", "type": "experience", "title": "My Exp", "items": [{"organization": "Work"}]}
        ],
        "template_name": str(tpl_id)
    }
    
    response = await client.post(
        "/api/render?debug=true",
        json=render_payload,
        headers=headers
    )
    assert response.status_code == 200
    latex = response.json()["latex_content"]
    
    # 3. Verify 'education' is present (it was missing from template structure)
    assert "My Education" in latex
    assert "My Exp" in latex
    
    # 4. Verify order (education should come before experience in result)
    edu_pos = latex.find("My Education")
    exp_pos = latex.find("My Exp")
    assert edu_pos < exp_pos, "Education should be rendered before Experience as per request order"


