from pydantic import BaseModel
from typing import Optional, List


class SearchRequest(BaseModel):
    query: str
    url: Optional[str] = None  # current page URL sent by extension


class ConfidenceBreakdown(BaseModel):
    not_expired: int = 0
    recently_verified: int = 0
    trusted_source: int = 0
    high_success_rate: int = 0
    site_wide: int = 0


class Coupon(BaseModel):
    code: Optional[str] = None
    discount: str
    source: str
    source_url: str
    expiry_date: Optional[str] = None
    confidence: int
    confidence_breakdown: ConfidenceBreakdown
    verified_at: Optional[str] = None
    success_rate: Optional[float] = None
    is_site_wide: bool = False
    description: str
    store: str
    found_on_page: bool = False  # True if extracted from current page by extension


class SearchResponse(BaseModel):
    coupons: List[Coupon]
    query: str
    total: int
