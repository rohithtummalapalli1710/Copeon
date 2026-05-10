# Run backend and frontend together
Write-Host "Starting CouponFinder..." -ForegroundColor Cyan

# Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command",
  "cd '$PSScriptRoot\backend'; pip install -r requirements.txt -q; uvicorn main:app --reload --port 8000"

# Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command",
  "cd '$PSScriptRoot\frontend'; npm install; npm run dev"

Write-Host "Backend  -> http://localhost:8000" -ForegroundColor Green
Write-Host "Frontend -> http://localhost:5173" -ForegroundColor Green
Write-Host "Extension: load '$PSScriptRoot\extension' as unpacked in chrome://extensions" -ForegroundColor Yellow
