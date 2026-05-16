Deployment guide
================

This repository contains a React frontend (`frontend/`) and a FastAPI backend (`backend/`). The backend serves the built frontend when `backend/static/index.html` exists.

Recommended quick deployment (single container)
---------------------------------------------

We provide a multi-stage Dockerfile that builds the frontend and runs the backend. Example commands to build and run locally:

```bash
# build image (tag it as copeon)
docker build -t copeon:latest .

# run locally, exposing port 8000
docker run -p 8000:8000 copeon:latest

# then open http://localhost:8000 in your browser
```

Deploying to a platform
-----------------------

Render / Fly / DigitalOcean App Platform (Docker)
- Create a new service and point it at this repo.
- Choose Docker as the deploy method (or set build command to `docker build -t app .` as supported).
- Ensure the platform uses the Dockerfile at the repo root. It will build the frontend and start the backend.

Vercel (frontend) + Render (backend) — alternative
- Deploy backend as a Render Web Service (Python service) using `backend/` as the root. Start command:
  ```sh
  uvicorn main:app --host 0.0.0.0 --port $PORT
  ```
- Deploy frontend to Vercel using project root `frontend` (Build: `npm run build`, Output: `dist`). Set `VITE_API_URL` to your backend URL.

Notes
-----
- The Docker image builds the frontend using Node and copies the `dist` output into `backend/static` so the FastAPI server can serve the SPA.
- Backend already configures permissive CORS for convenience; tighten this in production.
- If you want a CI setup to build and publish the Docker image to a registry, I can add a GitHub Actions workflow next.
