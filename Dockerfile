# Multi-stage Dockerfile: build frontend, then run backend with built static files

# --- Frontend build stage ---
FROM node:18 AS node-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --silent
COPY frontend/ ./
RUN npm run build

# --- Python runtime stage ---
FROM python:3.11-slim
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Copy backend source
COPY backend/ ./backend/

# Create static dir and copy built frontend into backend/static
RUN mkdir -p backend/static
COPY --from=node-build /app/frontend/dist ./backend/static

# Install Python dependencies
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r ./backend/requirements.txt

EXPOSE 8000

# Use PORT env if provided by host (e.g. Render, Fly). Use shell form to allow expansion.
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
