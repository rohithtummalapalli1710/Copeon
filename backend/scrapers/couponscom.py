import re
import logging
from bs4 import BeautifulSoup
from typing import List, Optional
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

_SKIP_CODES = {"SALE", "FREE", "DEAL", "CODE", "BOGO", "OFF", "SHOP", "SAVE"}


class CouponsComScraper(BaseScraper):
    source_name = "Coupons.com"

    async def scrape(self, query: str) -> List[Coupon]:
        store = self.normalize_store(query)
        url = f"https://www.coupons.com/coupon-codes/{store}/"
        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"Coupons.com ({store}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")

        cards = soup.select(
            "article, [class*='coupon-item'], [class*='couponItem'], "
            "[class*='offer-card'], [class*='offerCard'], [class*='promo-card']"
        )
        if not cards:
            cards = [
                d for d in soup.select("div[class]")
                if re.search(r'\d+%|\$\d+|free|off', d.get_text(), re.I)
                and len(d.get_text(strip=True)) > 20
                and d.select_one("a")
            ][:15]

        coupons: List[Coupon] = []
        seen: set = set()
        for card in cards[:12]:
            title = self._best_title(card)
            if not title or len(title) < 8:
                continue
            if title in seen:
                continue
            seen.add(title)

            code = self._find_code(card)
            expiry = self._find_expiry(card)
            site_wide = self.is_site_wide(title)
            conf, breakdown = calculate_confidence(
                source=self.source_name, expiry_date=expiry, is_site_wide=site_wide
            )
            coupons.append(Coupon(
                code=code,
                discount=title[:80],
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

    @staticmethod
    def _best_title(card) -> str:
        for sel in ["h2", "h3", "h4", "[class*='title']", "[class*='description']", "[class*='offer']"]:
            el = card.select_one(sel)
            if el and len(el.get_text(strip=True)) > 8:
                return el.get_text(strip=True)[:200]
        return card.get_text(" ", strip=True)[:120]

    @staticmethod
    def _find_code(card) -> Optional[str]:
        for sel in ["[class*='code']", "code", "kbd", "[data-code]", "[data-coupon-code]"]:
            el = card.select_one(sel)
            if el:
                raw = el.get_text(strip=True).upper()
                if re.match(r'^[A-Z0-9]{3,20}$', raw) and raw not in _SKIP_CODES:
                    return raw
        inline = re.search(r'(?:code|promo)\s+([A-Z0-9]{4,20})\b', card.get_text().upper())
        if inline and inline.group(1) not in _SKIP_CODES:
            return inline.group(1)
        return None

    @staticmethod
    def _find_expiry(card) -> Optional[str]:
        el = card.select_one("time, [class*='expir'], [class*='valid'], [class*='expire']")
        if el:
            raw = el.get("datetime") or el.get_text(strip=True)
            m = re.search(r'(\d{4}-\d{2}-\d{2})', str(raw))
            if m:
                return m.group(1)
        return None
