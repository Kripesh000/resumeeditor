# Next.js + FastAPI Project

This is a boilerplate setup for a Next.js frontend and a FastAPI backend.

## Structure

- `frontend/`: Next.js application (Port 3000)
- `backend/`: FastAPI application (Port 8000)

## Getting Started

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   pip install -r requirements.txt
   ```
3. Run the backend server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Integration

The frontend uses a custom utility in `src/lib/api.ts` to fetch data from `http://localhost:8000`. 
CORS is configured in `backend/main.py` to allow requests from `http://localhost:3000`.
