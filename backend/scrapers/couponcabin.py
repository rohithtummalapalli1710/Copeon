import re
import logging
from bs4 import BeautifulSoup
from typing import List, Optional
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

_SKIP_CODES = {"SALE", "FREE", "DEAL", "CODE", "BOGO", "OFF", "SHOP", "SAVE", "CLICK"}


class CouponCabinScraper(BaseScraper):
    source_name = "CouponCabin"

    async def scrape(self, query: str) -> List[Coupon]:
        store = self.normalize_store(query)
        url = f"https://www.couponcabin.com/coupons/{store}/"
        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"CouponCabin ({store}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")

        cards = soup.select(
            "[class*='coupon-item'], [class*='couponItem'], [class*='coupon-card'], "
            "article, li[class*='coupon'], [class*='offer']"
        )
        if not cards:
            cards = [
                d for d in soup.select("div[class], li[class]")
                if re.search(r'\d+%|\$\d+|free|off', d.get_text(), re.I)
                and len(d.get_text(strip=True)) > 20
            ][:15]

        coupons: List[Coupon] = []
        for card in cards[:12]:
            title = self._best_title(card)
            if not title or len(title) < 8:
                continue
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
        for sel in ["h2", "h3", "[class*='title']", "[class*='desc']", "[class*='offer-title']"]:
            el = card.select_one(sel)
            if el and len(el.get_text(strip=True)) > 8:
                return el.get_text(strip=True)[:200]
        return card.get_text(" ", strip=True)[:120]

    @staticmethod
    def _find_code(card) -> Optional[str]:
        for attr in ["data-code", "data-coupon", "data-promo"]:
            val = card.get(attr, "")
            if val and re.match(r'^[A-Z0-9]{3,20}$', val.upper()) and val.upper() not in _SKIP_CODES:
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
        el = card.select_one("time, [class*='expir'], [class*='valid']")
        if el:
            raw = el.get("datetime") or el.get_text(strip=True)
            m = re.search(r'(\d{4}-\d{2}-\d{2})', str(raw))
            if m:
                return m.group(1)
        return None
