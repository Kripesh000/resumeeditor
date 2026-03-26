from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from database import init_db, get_db_connection
from config import settings
from models import ResumeCreate, Resume, UserCreate, Token, TemplateCreate, Template, ResumeSection
from auth import get_password_hash, verify_password, create_access_token, get_current_user
import json
import aiosqlite
from datetime import timedelta
import subprocess
import os
import tempfile
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
from jinja2 import Environment, FileSystemLoader, DictLoader

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Hello from FastAPI"}

@app.post("/api/auth/register", response_model=dict)
async def register(user: UserCreate):
    db = await get_db_connection()
    try:
        hashed_password = get_password_hash(user.password)
        await db.execute(
            "INSERT INTO users (email, hashed_password) VALUES (?, ?)",
            (user.email, hashed_password)
        )
        await db.commit()
        return {"status": "success", "message": "User registered successfully"}
    except aiosqlite.IntegrityError:
        raise HTTPException(status_code=400, detail="Email already registered")
    finally:
        await db.close()

@app.post("/api/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    db = await get_db_connection()
    try:
        async with db.execute("SELECT id, email, hashed_password FROM users WHERE email = ?", (form_data.username,)) as cursor:
            user = await cursor.fetchone()
            if not user or not verify_password(form_data.password, user['hashed_password']):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Incorrect email or password",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            
            access_token = create_access_token(data={"sub": user['email']})
            return {"access_token": access_token, "token_type": "bearer"}
    finally:
        await db.close()

@app.post("/api/resumes", response_model=dict)
async def create_resume(resume: ResumeCreate, current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        content_json = resume.content.model_dump_json()
        cursor = await db.execute(
            "INSERT INTO resumes (user_id, title, content) VALUES (?, ?, ?)",
            (current_user['id'], resume.title, content_json)
        )
        await db.commit()
        resume_id = cursor.lastrowid
        return {"status": "success", "id": resume_id, "message": "Resume created successfully"}
    finally:
        await db.close()

@app.get("/api/resumes", response_model=list)
async def list_resumes(current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        async with db.execute("SELECT id, user_id, title, content FROM resumes WHERE user_id = ?", (current_user['id'],)) as cursor:
            rows = await cursor.fetchall()
            resumes = []
            for row in rows:
                content = json.loads(row['content'])
                resumes.append({
                    "id": row['id'],
                    "user_id": row['user_id'],
                    "title": row['title'],
                    "content": content
                })
            return resumes
    finally:
        await db.close()

@app.get("/api/resumes/{resume_id}")
async def get_resume(resume_id: int, current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        async with db.execute("SELECT id, user_id, title, content FROM resumes WHERE id = ? AND user_id = ?", (resume_id, current_user['id'])) as cursor:
            row = await cursor.fetchone()
            if row:
                content = json.loads(row['content'])
                return {
                    "id": row['id'],
                    "user_id": row['user_id'],
                    "title": row['title'],
                    "content": content
                }
            raise HTTPException(status_code=404, detail="Resume not found")
    finally:
        await db.close()

@app.put("/api/resumes/{resume_id}")
async def update_resume(resume_id: int, resume: ResumeCreate, current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        content_json = resume.content.model_dump_json()
        # Verify ownership
        cursor = await db.execute(
            "UPDATE resumes SET title = ?, content = ? WHERE id = ? AND user_id = ?",
            (resume.title, content_json, resume_id, current_user['id'])
        )
        await db.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Resume not found or unauthorized")
        return {"status": "success"}
    finally:
        await db.close()

@app.delete("/api/resumes/{resume_id}")
async def delete_resume(resume_id: int, current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        cursor = await db.execute(
            "DELETE FROM resumes WHERE id = ? AND user_id = ?",
            (resume_id, current_user['id'])
        )
        await db.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Resume not found or unauthorized")
        return {"status": "success"}
    finally:
        await db.close()

@app.get("/api/content-library")
async def get_content_library(current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        async with db.execute("SELECT content FROM resumes WHERE user_id = ?", (current_user['id'],)) as cursor:
            rows = await cursor.fetchall()
            
            # Simple deduplication state
            # maps section_type -> { item_content_json: item_content }
            library_map = {}
            
            for row in rows:
                content = json.loads(row['content'])
                for section in content.get('sections', []):
                    s_type = section.get('type') or section.get('section_type')
                    if s_type not in library_map:
                        library_map[s_type] = {}
                    
                    for item in section.get('items', []):
                        # Create a simple "identity" for the item to deduplicate
                        identity = json.dumps(item, sort_keys=True)
                        if identity not in library_map[s_type]:
                            library_map[s_type][identity] = item
            
            # Reformat for the frontend
            formatted_library = []
            for s_type, items in library_map.items():
                formatted_library.append({
                    "section_type": s_type,
                    "items": list(items.values())
                })
                
            return {"sections": formatted_library}
    finally:
        await db.close()

# --- Template Management ---

SYSTEM_TEMPLATES = {
    "modern_serif": "Modern Serif",
    "minimalist_sans": "Minimalist Sans",
    "professional_classic": "Professional Classic",
    "executive_clean": "Executive Clean",
    "creative_bold": "Creative Bold",
    "tech_compact": "Tech Compact"
}

@app.get("/api/templates")
async def list_templates(current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        system_templates = [
            {"id": tid, "name": tname, "is_system": True}
            for tid, tname in SYSTEM_TEMPLATES.items()
        ]
        
        # User templates
        async with db.execute("SELECT id, name, base_template_id, is_public FROM templates WHERE user_id = ?", (current_user['id'],)) as cursor:
            rows = await cursor.fetchall()
            user_templates = []
            for row in rows:
                user_templates.append({
                    "id": str(row['id']),
                    "name": row['name'],
                    "base_template_id": row['base_template_id'],
                    "is_public": bool(row['is_public']),
                    "is_system": False
                })
        
        return system_templates + user_templates
    finally:
        await db.close()

@app.get("/api/blocks")
async def list_blocks():
    import os
    base_dir = os.path.dirname(os.path.abspath(__file__))
    blocks_dir = os.path.join(base_dir, "templates", "blocks")
    
    blocks = {}
    if os.path.exists(blocks_dir):
        for f in os.listdir(blocks_dir):
            if f.endswith(".tex.j2"):
                block_id = f.replace(".tex.j2", "")
                with open(os.path.join(blocks_dir, f), "r") as file:
                    blocks[block_id] = file.read()
    return blocks

@app.get("/api/templates/{template_id}")
async def get_template(template_id: str, current_user: dict = Depends(get_current_user)):
    # Check if it's a system template
    if template_id in SYSTEM_TEMPLATES:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        path = os.path.join(base_dir, "templates", f"{template_id}.tex.j2")
        with open(path, "r") as f:
            return {"id": template_id, "name": template_id.replace('_', ' ').title(), "source": f.read(), "is_system": True}

    # Otherwise look in DB
    db = await get_db_connection()
    try:
        async with db.execute("SELECT id, name, source, base_template_id FROM templates WHERE id = ? AND (user_id = ? OR is_public = 1)", (template_id, current_user['id'])) as cursor:
            row = await cursor.fetchone()
            if row:
                return {
                    "id": str(row['id']),
                    "name": row['name'],
                    "source": row['source'],
                    "base_template_id": row['base_template_id'],
                    "is_system": False
                }
            raise HTTPException(status_code=404, detail="Template not found")
    finally:
        await db.close()

@app.post("/api/templates")
async def create_template(template: TemplateCreate, current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        cursor = await db.execute(
            "INSERT INTO templates (user_id, name, source, structure, config, base_template_id, is_public) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (current_user["id"], template.name, template.source, 
             json.dumps(template.structure) if template.structure else None,
             json.dumps(template.config) if template.config else None,
             template.base_template_id, 1 if template.is_public else 0)
        )
        await db.commit()
        return {"id": cursor.lastrowid, "name": template.name}
    finally:
        await db.close()

@app.put("/api/templates/{template_id}")
async def update_template(template_id: int, template: TemplateCreate, current_user: dict = Depends(get_current_user)):
    db = await get_db_connection()
    try:
        await db.execute(
            "UPDATE templates SET name = ?, source = ?, structure = ?, config = ?, is_public = ? WHERE id = ? AND user_id = ?",
            (template.name, template.source,
             json.dumps(template.structure) if template.structure else None,
             json.dumps(template.config) if template.config else None,
             1 if template.is_public else 0, template_id, current_user["id"])
        )
        await db.commit()
        return {"status": "success"}
    finally:
        await db.close()

from jinja2 import Environment, FileSystemLoader, DictLoader

class RenderRequest(BaseModel):
    personal: dict
    sections: List[ResumeSection]
    settings: dict = {}
    template_name: str = "modern_serif"
    source_override: Optional[str] = None
    structure: Optional[dict] = None # New: {"main": ["header", "experience", "education"]}

def md_to_latex(text: str) -> str:
    if not text: return ""
    import re
    
    # Step 0: Escape backslashes first (to avoid double-escaping later additions)
    text = text.replace('\\', r'\textbackslash{}')
    
    # Step 1: Escape special LaTeX characters
    chars = {
        '&': r'\&',
        '%': r'\%',
        '$': r'\$',
        '#': r'\#',
        '{': r'\{',
        '}': r'\}',
        '≈': r'\(\approx\)',
        # '_' is handled carefully to not break italics
    }
    for char, replacement in chars.items():
        text = text.replace(char, replacement)
    
    # Step 2: Bold: **text** or __text__
    text = re.sub(r'(\*\*|__)(.*?)\1', r'\\textbf{\2}', text)
    
    # Step 3: Italic: *text* or _text_
    text = re.sub(r'(\*|_)(.*?)\1', r'\\textit{\2}', text)
    
    # Step 4: Final escape for remaining underscores (that weren't used for italics)
    text = text.replace('_', r'\_')
    
    return text

from fastapi import BackgroundTasks

@app.post("/api/render")
async def render_resume(request: RenderRequest, background_tasks: BackgroundTasks, debug: bool = False, current_user: dict = Depends(get_current_user)):
    # 0. Pre-process personal info and sections for Rich Text
    processed_personal = request.personal.copy()
    for key, value in processed_personal.items():
        if isinstance(value, str):
            processed_personal[key] = md_to_latex(value)

    processed_sections = []
    for section in request.sections:
        # Use model_dump to get a dict for mutation, then maybe use as model or dict
        # Actually, let's keep it as a model for Jinja2 compatibility (avoids .items() method issue)
        s = section.model_copy(deep=True)
        s.title = md_to_latex(s.title)
        
        new_items = []
        for item in s.items:
            i = item.copy() # item is a dict in ResumeSection
            for key in ['description', 'role', 'organization', 'institution', 'degree', 'label', 'location', 'title', 'subtitle']:
                if key in i and isinstance(i[key], str):
                    i[key] = md_to_latex(i[key])
            if 'highlights' in i and isinstance(i['highlights'], list):
                i['highlights'] = [md_to_latex(h) for h in i['highlights']] 
            if 'bullets' in i and isinstance(i['bullets'], list):
                i['bullets'] = [md_to_latex(b) for b in i['bullets']]
            new_items.append(i)
        s.items = new_items
        processed_sections.append(s)

    import io
    from fastapi import Response
    from jinja2 import Environment, FileSystemLoader, DictLoader
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    template_dir = os.path.join(base_dir, "templates")
    
    latex_content = None
    current_structure = request.structure
    current_theme = request.settings

    # 1. Fetch from DB if it's a numeric (custom) template ID
    if not current_structure and request.template_name not in SYSTEM_TEMPLATES:
        try:
            template_id = int(request.template_name)
            db = await get_db_connection()
            try:
                db.row_factory = aiosqlite.Row
                async with db.execute("SELECT structure, config, source FROM templates WHERE id = ?", (template_id,)) as cursor:
                    row = await cursor.fetchone()
                    if row:
                        if row["structure"]:
                            current_structure = json.loads(row["structure"])
                            current_theme = json.loads(row["config"]) if row["config"] else current_theme
                        elif row["source"]:
                            template_env = Environment(loader=DictLoader({'custom': row["source"]}))
                            template = template_env.get_template('custom')
                            latex_content = template.render(
                                personal=processed_personal,
                                sections=processed_sections,
                                settings=current_theme
                            )
            finally:
                await db.close()
        except (ValueError, TypeError):
            pass

    # 2. Block-Based Rendering (when structure is provided)
    if not latex_content and current_structure:
        blocks_dir = os.path.join(template_dir, "blocks")
        env = Environment(loader=FileSystemLoader(blocks_dir))
        
        rendered_blocks = {}
        header_tpl = env.get_template("header.tex.j2")
        rendered_blocks["header"] = header_tpl.render(personal=processed_personal, theme=current_theme)
        
        # If request explicitly provided a structure, use it (strict).
        # Otherwise, derive from processed_sections (sync behavior).
        if request.structure and "main" in request.structure:
            main_blocks = request.structure["main"]
        else:
            main_blocks = ["header"] + [s.type for s in processed_sections]
            # De-duplicate while preserving order
            main_blocks = list(dict.fromkeys(main_blocks))
        
        for block_id in main_blocks:
            if block_id == "header":
                continue
            
            # Use processed_sections for md_to_latex support
            section_data = next((s for s in processed_sections if s.type == block_id), None)
            if not section_data:
                continue
            
            try:
                block_source = None
                if (request.structure is not None) and ('sources' in request.structure):
                    block_source = request.structure['sources'].get(block_id)
                
                if block_source:
                    block_tpl = Environment(loader=DictLoader({'block': block_source})).get_template('block')
                else:
                    block_tpl = env.get_template(f"{block_id}.tex.j2")
                
                rendered_blocks[block_id] = block_tpl.render(
                    section=section_data, 
                    personal=processed_personal, 
                    theme=current_theme
                )
            except Exception as e:
                print(f"BLOCK RENDER WARNING ({block_id}): {e}")
                title = getattr(section_data, 'title', 'Section')
                rendered_blocks[block_id] = f"\\section*{{{title}}}"
        
        # Render base template directly to final LaTeX
        base_tpl = env.get_template("base.tex.j2")
        latex_content = base_tpl.render(
            regions={"main": main_blocks},
            blocks=rendered_blocks,
            theme=current_theme,
            personal=processed_personal
        )

    # 3. Fallback to System Templates
    if not latex_content:
        if request.source_override:
            template_env = Environment(loader=DictLoader({'custom': request.source_override}))
            template = template_env.get_template('custom')
        elif request.template_name in SYSTEM_TEMPLATES:
            template_env = Environment(loader=FileSystemLoader(template_dir))
            template = template_env.get_template(f"{request.template_name}.tex.j2")
        else:
            raise HTTPException(status_code=404, detail="Template not found")
        
        latex_content = template.render(
            personal=processed_personal,
            sections=processed_sections,
            settings=current_theme
        )

    # 4. PDF Generation with absolute isolation for concurrency
    if debug:
        return {"latex_content": latex_content}

    from fastapi import BackgroundTasks
    import shutil

    # Create a unique temp directory for this specific render request
    temp_dir = tempfile.mkdtemp(prefix="resume_render_")
    
    def cleanup_temp_dir(path: str):
        try:
            if os.path.exists(path):
                shutil.rmtree(path)
        except Exception as e:
            print(f"Cleanup error for {path}: {e}")

    try:
        input_file = os.path.join(temp_dir, "resume.tex")
        print("--- DEBUG: GENERATED LATEX START ---")
        print(latex_content)
        print("--- DEBUG: GENERATED LATEX END ---")
        with open(input_file, "w") as f:
            f.write(latex_content)
                
        # Run tectonic in the isolated directory
        result = subprocess.run(
            ["tectonic", "resume.tex"], 
            cwd=temp_dir, 
            capture_output=True, 
            text=True
        )
        
        pdf_path = os.path.join(temp_dir, "resume.pdf")
        if not os.path.exists(pdf_path):
            error_detail = (result.stderr or "")[:500] if result.stderr else "Unknown compilation error"
            print(f"TECTONIC FAILED in {temp_dir}:\n{result.stderr}")
            cleanup_temp_dir(temp_dir)
            raise HTTPException(status_code=500, detail=f"PDF compilation failed: {error_detail}")
        
        # Use the injected background_tasks to delete the folder AFTER the file is served
        background_tasks.add_task(cleanup_temp_dir, temp_dir)
        
        return FileResponse(
            pdf_path, 
            media_type="application/pdf", 
            filename="resume.pdf",
            background=background_tasks
        )
        
    except HTTPException:
        cleanup_temp_dir(temp_dir)
        raise
    except Exception as e:
        cleanup_temp_dir(temp_dir)
        import traceback
        print(f"RENDER ERROR: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Render error: {str(e)}")

