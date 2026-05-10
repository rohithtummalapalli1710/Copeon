import asyncio
import re
import logging
from typing import List, Optional
from models import Coupon
from .retailmenot import RetailMeNotScraper
from .couponfollow import CouponFollowScraper
from .dealhack import DealhackScraper
from .websearch import WebSearchScraper

logger = logging.getLogger(__name__)

_COUPON_SITE_PATTERNS = [
    r'retailmenot\.com/view/([^./&]+)\.com',
    r'couponfollow\.com/site/([^./&]+)\.com',
    r'dealhack\.com/([^./&]+)-(?:promo|coupon)',
    r'coupons\.com/coupon-codes/([^./&]+)',
]


async def _resolve_store(query: str) -> str:
    """
    If the query is a product name (e.g. 'cloudtilt shoes'), find the store slug
    by peeking at DuckDuckGo coupon search results.
    Returns the best store slug, e.g. 'on' for cloudtilt → on.com.
    """
    from urllib.parse import unquote, urlparse, parse_qs
    from curl_cffi.requests import AsyncSession
    from bs4 import BeautifulSoup

    search = f"{query} coupon codes"
    url = f"https://html.duckduckgo.com/html/?q={search.replace(' ', '+')}"
    try:
        async with AsyncSession() as s:
            r = await s.get(url, impersonate="chrome", timeout=15)
        soup = BeautifulSoup(r.text, "lxml")
        for a in soup.select("a[href]"):
            raw_href = a.get("href", "")
            # DDG wraps real URLs in uddg= param; decode it
            if "uddg=" in raw_href:
                parsed = urlparse("https:" + raw_href if raw_href.startswith("//") else raw_href)
                uddg = parse_qs(parsed.query).get("uddg", [""])[0]
                href = unquote(uddg)
            else:
                href = unquote(raw_href)

            for pat in _COUPON_SITE_PATTERNS:
                m = re.search(pat, href)
                if m:
                    logger.info("Resolved '%s' → '%s' via %s", query, m.group(1), href[:60])
                    return m.group(1).lower()
    except Exception as e:
        logger.warning("Store resolution failed: %s", e)

    # Fallback: normalize the query directly
    q = query.lower().strip()
    q = re.sub(r'https?://(www\.)?', '', q)
    q = re.sub(r'[./].*', '', q)
    q = re.sub(r'\s+', '', q)
    return q


async def scrape_all(query: str, url: Optional[str] = None) -> List[Coupon]:
    # Resolve product name → store slug (e.g. "cloudtilt" → "on")
    store = await _resolve_store(query)
    if store != query.lower().strip():
        logger.info("Resolved '%s' → store slug '%s'", query, store)

    direct_scrapers = [RetailMeNotScraper(), CouponFollowScraper(), DealhackScraper()]

    # Run direct coupon-site scrapers with the resolved store name
    direct_results = await asyncio.gather(
        *[s.scrape(store) for s in direct_scrapers],
        return_exceptions=True,
    )

    # Run web search with the original query for extra coverage
    web_results = await WebSearchScraper().scrape(query)

    coupons: List[Coupon] = []
    for result in direct_results:
        if isinstance(result, list):
            coupons.extend(result)
        elif isinstance(result, Exception):
            logger.error("Scraper error: %s", result)
    coupons.extend(web_results)

    # Deduplicate by code + source
    seen: set = set()
    unique: List[Coupon] = []
    for c in coupons:
        key = f"{c.code or c.description}:{c.source}"
        if key not in seen:
            seen.add(key)
            unique.append(c)

    return unique
