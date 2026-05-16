import re
import time
import asyncio
import logging
from typing import List, Optional
from models import Coupon
from .retailmenot import RetailMeNotScraper
from .couponfollow import CouponFollowScraper
from .dealhack import DealhackScraper
from .slickdeals import SlickdealsScraper
from .couponscom import CouponsComScraper
from .couponcabin import CouponCabinScraper
from .savings import SavingsScraper
from .groupon import GrouponScraper
from .knoji import KnojiScraper
from .promocodewatch import PromoCodeWatchScraper
from .websearch import WebSearchScraper

logger = logging.getLogger(__name__)

# ── In-memory cache ────────────────────────────────────────────────────────────
_CACHE_TTL = 600  # seconds (10 min)
_cache: dict[str, tuple[float, list[Coupon]]] = {}
_store_cache: dict[str, tuple[float, str]] = {}  # query → resolved store slug

# ── URL patterns for store resolution ─────────────────────────────────────────
_COUPON_SITE_PATTERNS = [
    r'retailmenot\.com/view/([^./&]+)\.com',
    r'couponfollow\.com/site/([^./&]+)\.com',
    r'dealhack\.com/([^./&]+)-(?:promo|coupon)',
    r'slickdeals\.net/coupons/([^./&/]+)',
    r'coupons\.com/coupon-codes/([^./&/]+)',
    r'couponcabin\.com/coupons/([^./&/]+)',
    r'savings\.com/([^./&/]+)',
    r'groupon\.com/coupons/([^./&/]+)',
    r'knoji\.com/coupons/([^./&/]+)',
    r'promocodewatch\.com/([^./&]+)-promo-codes',
]


async def _resolve_store(query: str) -> str:
    """Return a store slug for the query, e.g. 'cloudtilt' → 'on'."""
    from urllib.parse import unquote, urlparse, parse_qs
    from curl_cffi.requests import AsyncSession
    from bs4 import BeautifulSoup

    # Check store-resolution cache first
    cached = _store_cache.get(query.lower())
    if cached and time.time() - cached[0] < _CACHE_TTL * 6:  # store slugs are stable, cache longer
        return cached[1]

    from urllib.parse import quote_plus
    search = f"{query} coupon codes"
    url = f"https://html.duckduckgo.com/html/?q={quote_plus(search)}"
    try:
        async with AsyncSession() as s:
            r = await s.get(url, impersonate="chrome", timeout=15)
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(r.text, "lxml")
        for a in soup.select("a[href]"):
            raw_href = a.get("href", "")
            if "uddg=" in raw_href:
                parsed = urlparse("https:" + raw_href if raw_href.startswith("//") else raw_href)
                from urllib.parse import parse_qs
                uddg = parse_qs(parsed.query).get("uddg", [""])[0]
                href = unquote(uddg)
            else:
                href = unquote(raw_href)
            for pat in _COUPON_SITE_PATTERNS:
                m = re.search(pat, href)
                if m:
                    slug = m.group(1).lower()
                    _store_cache[query.lower()] = (time.time(), slug)
                    logger.info("Resolved '%s' → '%s'", query, slug)
                    return slug
    except Exception as e:
        logger.warning("Store resolution failed: %s", e)

    # Fallback: clean up the query into a slug, stripping special chars like &
    slug = query.lower().strip()
    slug = re.sub(r'https?://(www\.)?', '', slug)
    slug = re.sub(r'[&+]', '', slug)          # remove & and + (H&M → hm)
    slug = re.sub(r'[./\s].*', '', slug)      # stop at first dot/slash/space
    slug = re.sub(r'[^a-z0-9]', '', slug)     # strip any remaining non-alphanumeric
    _store_cache[query.lower()] = (time.time(), slug)
    return slug


def _normalize_discount(text: str) -> str:
    """Collapse equivalent discount descriptions to a canonical form."""
    t = text.lower().strip()
    t = re.sub(r'\s+', ' ', t)
    # Extract the core discount amount for grouping
    m = re.search(r'(\d+\s*%|\$\s*\d+)\s*off', t)
    if m:
        return m.group(0).replace(' ', '')
    if 'free shipping' in t:
        return 'freeshipping'
    if 'bogo' in t or 'buy one get one' in t:
        return 'bogo'
    # For everything else, use first 60 chars as key
    return re.sub(r'[^a-z0-9]', '', t)[:60]


_NOISE_DISCOUNT_RE = re.compile(
    r'^(added by|submitted by|verified by|\d+\s+interested|\d+\s+used)', re.I
)

def _deduplicate(coupons: List[Coupon]) -> List[Coupon]:
    """
    Three-pass deduplication:
      1. Same code across sources → merge into one (highest confidence wins, sources listed)
      2. No-code coupons with equivalent discount → keep top 1 per canonical discount
      3. Cap total results at 20
    """
    # Remove obvious noise before processing
    coupons = [c for c in coupons if not _NOISE_DISCOUNT_RE.match(c.discount)]

    # Pass 1 — merge same code
    code_map: dict[str, Coupon] = {}
    no_code: List[Coupon] = []

    for c in coupons:
        if c.code:
            key = c.code.upper()
            if key not in code_map or c.confidence > code_map[key].confidence:
                code_map[key] = c
            else:
                # Mention the extra source in description if different
                existing = code_map[key]
                if c.source not in existing.source:
                    code_map[key] = existing.model_copy(
                        update={"source": f"{existing.source}, {c.source}"}
                    )
        else:
            no_code.append(c)

    # Pass 2 — deduplicate no-code by canonical discount
    discount_map: dict[str, Coupon] = {}
    for c in no_code:
        key = _normalize_discount(c.discount)
        if key not in discount_map or c.confidence > discount_map[key].confidence:
            discount_map[key] = c

    merged = list(code_map.values()) + list(discount_map.values())

    # Pass 3 — sort by confidence and cap
    merged.sort(key=lambda c: c.confidence, reverse=True)
    return merged[:20]


async def scrape_all(query: str, url: Optional[str] = None) -> List[Coupon]:
    cache_key = query.lower().strip()

    # Return cached results if fresh
    cached = _cache.get(cache_key)
    if cached and time.time() - cached[0] < _CACHE_TTL:
        logger.info("Cache hit for '%s'", query)
        return cached[1]

    # Resolve the store slug and run direct scrapers concurrently
    store = await _resolve_store(query)

    direct_scrapers = [
        RetailMeNotScraper(),
        CouponFollowScraper(),
        DealhackScraper(),
        SlickdealsScraper(),
        CouponsComScraper(),
        CouponCabinScraper(),
        SavingsScraper(),
        GrouponScraper(),
        KnojiScraper(),
        PromoCodeWatchScraper(),
    ]
    direct_results = await asyncio.gather(
        *[s.scrape(store) for s in direct_scrapers],
        return_exceptions=True,
    )

    coupons: List[Coupon] = []
    for result in direct_results:
        if isinstance(result, list):
            coupons.extend(result)
        elif isinstance(result, Exception):
            logger.error("Scraper error: %s", result)

    # Only use web search if direct scrapers came up short
    if len(coupons) < 6:
        logger.info("Direct scrapers returned %d results, falling back to web search", len(coupons))
        web = await WebSearchScraper().scrape(query)
        coupons.extend(web)

    result = _deduplicate(coupons)

    # Only cache non-empty results so a failed scrape doesn't poison the cache
    if result:
        _cache[cache_key] = (time.time(), result)
    return result
