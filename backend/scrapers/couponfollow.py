import re
import base64
import logging
from bs4 import BeautifulSoup
from typing import List, Optional
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

_SKIP_CODES = {"SALE", "FREE", "DEAL", "CODE", "BOGO", "OFF", "SHOP", "SAVE"}


def _decode_ug2xx(encoded: str, key: str) -> Optional[str]:
    """
    Mirrors CouponFollow's JS decode function pn(e):
      atob(e).split(',').map((n,i) => n ^ key.charCodeAt(i % key.length))
    """
    try:
        numbers = [int(x) for x in base64.b64decode(encoded).decode().split(",")]
        code = "".join(chr(num ^ ord(key[i % len(key)])) for i, num in enumerate(numbers))
        # Strip any affiliate suffix after the first underscore run
        clean = re.split(r'_\d+_', code)[0]
        return clean if re.match(r'^[A-Za-z0-9_\-]{3,25}$', clean) else None
    except Exception:
        return None


class CouponFollowScraper(BaseScraper):
    source_name = "CouponFollow"

    async def scrape(self, query: str) -> List[Coupon]:
        store = self.normalize_store(query)
        url = f"https://couponfollow.com/site/{store}.com"
        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"CouponFollow ({store}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")

        # Extract the XOR decryption key stored in #siteOut[data-info]
        site_out = soup.select_one("#siteOut")
        xor_key = site_out.get("data-info", "") if site_out else ""

        # CouponFollow renders offers inside <article> elements
        articles = soup.select("article")
        if not articles:
            logger.info("CouponFollow: no article elements for %s", store)
            return []

        _NOISE_PREFIXES = ("added by ", "submitted by ", "verified by ", "shared by ")

        coupons: List[Coupon] = []
        for art in articles[:15]:
            tokens = [t.strip() for t in art.stripped_strings if t.strip()]

            title = self._best_title(tokens)
            if not title or len(title) < 8:
                continue
            # Skip user-attribution noise lines
            if any(title.lower().startswith(p) for p in _NOISE_PREFIXES):
                continue

            code = self._find_code(art, tokens, xor_key)
            discount = self._short_discount(title)
            expiry = self._find_expiry(art)
            site_wide = self.is_site_wide(title)

            conf, breakdown = calculate_confidence(
                source=self.source_name,
                expiry_date=expiry,
                is_site_wide=site_wide,
            )
            coupons.append(Coupon(
                code=code,
                discount=discount or title[:80],
                source=self.source_name,
                source_url=url,
                expiry_date=expiry,
                confidence=conf,
                confidence_breakdown=breakdown,
                is_site_wide=site_wide,
                description=title[:200],
                store=store,
            ))

        return coupons

    # --- helpers ---

    @staticmethod
    def _best_title(tokens: List[str]) -> str:
        candidates = [t for t in tokens
                      if len(t) > 15 and re.search(r'\d|off|save|free|discount|deal', t, re.I)]
        if candidates:
            return max(candidates, key=len)
        long_ones = [t for t in tokens if len(t) > 12]
        return max(long_ones, key=len) if long_ones else ""

    @staticmethod
    def _short_discount(title: str) -> str:
        m = re.search(r'(\d+%|\$\d+)\s*off', title, re.I)
        return m.group(0) if m else title[:60]

    @staticmethod
    def _find_code(art, tokens: List[str], xor_key: str = "") -> Optional[str]:
        # 1. Decode the obfuscated code from data-ug2xx (CouponFollow's hidden code storage)
        reveal_el = art.select_one("[data-ug2xx]")
        if reveal_el and xor_key:
            decoded = _decode_ug2xx(reveal_el.get("data-ug2xx", ""), xor_key)
            if decoded and decoded.upper() not in _SKIP_CODES:
                return decoded.upper()

        # 2. Explicit data-code attribute
        code_el = art.select_one("[data-code], [class*='coupon-code'], [class*='promo-code']")
        if code_el:
            raw = code_el.get_text(strip=True).upper()
            if re.match(r'^[A-Z0-9]{4,20}$', raw) and raw not in _SKIP_CODES:
                return raw

        # 3. Inline text mention
        full_text = " ".join(tokens)
        inline = re.search(r'(?:code|promo|coupon)\s+([A-Z0-9]{4,20})\b', full_text.upper())
        if inline and inline.group(1) not in _SKIP_CODES:
            return inline.group(1)

        return None

    @staticmethod
    def _find_expiry(art) -> Optional[str]:
        expiry_el = art.select_one("[class*='expir'], [class*='valid'], time")
        if expiry_el:
            raw = expiry_el.get("datetime") or expiry_el.get_text(strip=True)
            m = re.search(r'(\d{4}-\d{2}-\d{2})', raw)
            if m:
                return m.group(1)
        return None
