# Deployment Guide: Docker & Local Bare-Metal

## Option 1: Docker Compose (Production Environment)
Launches Frontend, Backend, PostgreSQL, and Redis:
```bash
docker-compose up --build
```
- Frontend UI: `http://localhost`
- Backend API & Swagger: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## Option 2: Local Development (Without Docker)

### Backend Setup:
```powershell
# 1. Activate virtual environment
.\.venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install -r backend/requirements.txt

# 3. Start server
python signpal.py serve --port 8000
```

### Frontend Setup:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.
All `/api` and `/ws` traffic is automatically proxied to port 8000.
