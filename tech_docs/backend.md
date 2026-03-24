# Backend Deep Dive: High-Fidelity PDF Engine

## 🐍 Tech Stack
- **Language**: Python 3.10+
- **Web Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Asynchronous, Type-Safe)
- **PDF Engine**: [Tectonic](https://tectonic-typesetting.github.io/en-US/) (Modern LaTeX engine)
- **Templating**: [Jinja2](https://palletsprojects.com/p/jinja/)
- **Database**: [aiosqlite](https://github.com/omnilib/aiosqlite) (Async SQLite wrapper)
- **Auth**: [JWT](https://jwt.io/) (JSON Web Tokens) with [Passlib](https://passlib.readthedocs.io/en/stable/) (bcrypt hashing)

---

## 🔧 Core Systems

### 1. Isolated Rendering Engine (`main.py:render_resume`)
This is the most critical part of the backend. To ensure 100% thread safety and zero race conditions:
- **Dynamic Workspaces**: For every render request, the backend creates a unique `tempfile.TemporaryDirectory()`.
- **Isolation**: LaTeX files (`resume.tex`) and assets are written to this isolated folder, ensuring concurrent users never overwrite each other's data.
- **Auto-Cleanup**: Uses FastAPI's `BackgroundTasks` to purge the temporary directory immediately after the PDF is served to the client.

### 2. The "Bridge" (`md_to_latex`)
A custom regex-based parser that converts modern UI input into LaTeX-safe code:
- **Styling**: Converts `**bold**` to `\textbf{bold}` and `*italic*` to `\textit{italic}`.
- **Safety**: Automatically escapes dangerous LaTeX characters (`&`, `%`, `$`, `#`, `_`).
- **Advanced Glyphs**: Provides support for professional symbols like "≈" by mapping them to mathematical equivalents (`$\approx$`).

### 3. Modular Template System (`/templates`)
The backend manages 6 professional resume styles using Jinja2 inheritance:
- `modern_serif`, `creative_bold`, `executive_clean`, `minimalist_sans`, `professional_classic`, `tech_compact`.
- **Dynamic Content**: Each template loops through the generic `ResumeSection` model, handling complex logic like "Skills" (label/list) vs. "Experience" (bullets).
- **Other Section Support**: A highly flexible rendering block for custom categories, handling optional titles, dates, and subtitles.

---

## 🔐 Security & Data
- **User Isolation**: Every API request is guarded by `get_current_user`, ensuring users only access and render their own resume data.
- **Schema Management**: Pydantic v2 ensures strict data validation from the frontend before it ever touches the database or LaTeX engine.

---

## 🧪 Testing & Verification
- **Functional Tests**: `test_render.py` verifies the end-to-end PDF generation workflow.
- **Coverage**: Manual verification of LaTeX compilation output across all 6 themes.
