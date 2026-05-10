import re
import logging
from bs4 import BeautifulSoup
from typing import List, Optional
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

_SKIP_CODES = {"SALE", "FREE", "DEAL", "CODE", "BOGO", "OFF", "SHOP"}


class DealhackScraper(BaseScraper):
    source_name = "Dealhack"

    async def scrape(self, query: str) -> List[Coupon]:
        store = self.normalize_store(query)
        url = f"https://dealhack.com/{store}-promo-codes"
        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"Dealhack ({store}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")

        # Dealhack uses article or div cards for each deal
        cards = soup.select("article, [class*='deal-item'], [class*='coupon-item'], [class*='promo-card']")
        if not cards:
            # Broader fallback: any div that has a link and discount-looking text
            cards = [
                d for d in soup.select("div[class]")
                if d.select_one("a") and re.search(r'\d+%|\$\d+|free|off', d.get_text(), re.I)
                and len(d.get_text(strip=True)) > 20
            ][:20]

        coupons: List[Coupon] = []
        for card in cards[:15]:
            text = card.get_text(" ", strip=True)
            if len(text) < 10:
                continue

            title = self._best_title(card)
            if not title:
                continue

            code = self._find_code(card)
            discount = self._short_discount(title)
            expiry = self._find_expiry(card)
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
    def _best_title(card) -> str:
        # Prefer heading elements
        for tag in ["h2", "h3", "h4", "[class*='title']", "[class*='desc']"]:
            el = card.select_one(tag)
            if el and len(el.get_text(strip=True)) > 8:
                return el.get_text(strip=True)[:200]
        # Fallback: full text up to first period or 120 chars
        full = card.get_text(" ", strip=True)
        return full[:120]

    @staticmethod
    def _short_discount(title: str) -> str:
        m = re.search(r'(\d+%|\$\d+)\s*off', title, re.I)
        return m.group(0) if m else title[:60]

    @staticmethod
    def _find_code(card) -> Optional[str]:
        code_el = card.select_one("[class*='code'], kbd, code, [data-code]")
        if code_el:
            raw = code_el.get_text(strip=True).upper()
            if re.match(r'^[A-Z0-9]{3,20}$', raw) and raw not in _SKIP_CODES:
                return raw
        # Scan tokens
        for t in card.stripped_strings:
            t = t.strip()
            if re.match(r'^[A-Z0-9]{5,18}$', t) and t not in _SKIP_CODES:
                return t
        return None

    @staticmethod
    def _find_expiry(card) -> Optional[str]:
        time_el = card.select_one("time, [class*='expir'], [class*='valid']")
        if time_el:
            raw = time_el.get("datetime") or time_el.get_text(strip=True)
            m = re.search(r'(\d{4}-\d{2}-\d{2})', str(raw))
            if m:
                return m.group(1)
        return None
