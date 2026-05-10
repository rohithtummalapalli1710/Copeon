import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import SearchRequest, SearchResponse
from scrapers import scrape_all

logging.basicConfig(level=logging.INFO)

app = FastAPI(title="Copeon.com API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten to your domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/search", response_model=SearchResponse)
async def search_coupons(req: SearchRequest):
    try:
        coupons = await scrape_all(req.query, req.url)
        coupons.sort(key=lambda c: c.confidence, reverse=True)
        return SearchResponse(coupons=coupons, query=req.query, total=len(coupons))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
