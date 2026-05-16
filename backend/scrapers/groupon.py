import re
import logging
from bs4 import BeautifulSoup
from typing import List, Optional
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

_SKIP_CODES = {"SALE", "FREE", "DEAL", "CODE", "BOGO", "OFF", "SHOP", "SAVE", "GROUPON"}


class GrouponScraper(BaseScraper):
    source_name = "Groupon"

    async def scrape(self, query: str) -> List[Coupon]:
        store = self.normalize_store(query)
        url = f"https://www.groupon.com/coupons/{store}"
        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"Groupon ({store}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")

        # Groupon coupon pages list deals in structured sections
        cards = soup.select(
            "[class*='coupon'], [class*='deal-tile'], [class*='dealTile'], "
            "article, [class*='offer'], [data-bhc*='CouponCode']"
        )
        if not cards:
            cards = [
                d for d in soup.select("div[class], li[class]")
                if re.search(r'\d+%|\$\d+|free|off', d.get_text(), re.I)
                and 20 < len(d.get_text(strip=True)) < 400
                and d.select_one("a")
            ][:15]

        coupons: List[Coupon] = []
        seen: set = set()
        for card in cards[:12]:
            title = self._best_title(card)
            if not title or len(title) < 8:
                continue
            key = title[:40]
            if key in seen:
                continue
            seen.add(key)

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
        for sel in ["h2", "h3", "[class*='title']", "[class*='description']", "[class*='offer']"]:
            el = card.select_one(sel)
            if el:
                t = el.get_text(strip=True)
                if len(t) > 8:
                    return t[:200]
        return card.get_text(" ", strip=True)[:120]

    @staticmethod
    def _find_code(card) -> Optional[str]:
        # Groupon sometimes stores code in data attributes
        for attr in ["data-code", "data-coupon-code", "data-promo-code"]:
            val = card.get(attr, "")
            if val and re.match(r'^[A-Za-z0-9]{3,20}$', val) and val.upper() not in _SKIP_CODES:
                return val.upper()
        for sel in ["[class*='code']", "code", "kbd", "[data-code]"]:
            el = card.select_one(sel)
            if el:
                raw = el.get_text(strip=True).upper()
                if re.match(r'^[A-Z0-9]{3,20}$', raw) and raw not in _SKIP_CODES:
                    return raw
        for t in card.stripped_strings:
            t = t.strip().upper()
            if re.match(r'^[A-Z0-9]{5,18}$', t) and t not in _SKIP_CODES and re.search(r'[0-9]', t):
                return t
        return None

    @staticmethod
    def _find_expiry(card) -> Optional[str]:
        el = card.select_one("time, [class*='expir'], [class*='valid'], [class*='end-date']")
        if el:
            raw = el.get("datetime") or el.get_text(strip=True)
            m = re.search(r'(\d{4}-\d{2}-\d{2})', str(raw))
            if m:
                return m.group(1)
        return None
