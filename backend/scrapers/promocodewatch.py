import re
import logging
from bs4 import BeautifulSoup
from typing import List, Optional
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

_SKIP_CODES = {"SALE", "FREE", "DEAL", "CODE", "BOGO", "OFF", "SHOP", "SAVE", "PROMO"}


class PromoCodeWatchScraper(BaseScraper):
    source_name = "PromoCodeWatch"

    async def scrape(self, query: str) -> List[Coupon]:
        store = self.normalize_store(query)
        url = f"https://www.promocodewatch.com/{store}-promo-codes"
        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"PromoCodeWatch ({store}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")

        cards = soup.select(
            "article, [class*='coupon'], [class*='promo-code'], [class*='promoCode'], "
            "[class*='offer'], li[class*='code'], [class*='deal-item']"
        )
        if not cards:
            cards = [
                d for d in soup.select("div[class], li")
                if re.search(r'\d+%|\$\d+|free|off', d.get_text(), re.I)
                and 20 < len(d.get_text(strip=True)) < 400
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
        for sel in ["h2", "h3", "h4", "[class*='title']", "[class*='desc']", "[class*='offer']"]:
            el = card.select_one(sel)
            if el:
                t = el.get_text(strip=True)
                if len(t) > 8:
                    return t[:200]
        long_tokens = [t.strip() for t in card.stripped_strings if len(t.strip()) > 15]
        return max(long_tokens, key=len)[:200] if long_tokens else ""

    @staticmethod
    def _find_code(card) -> Optional[str]:
        # PromoCodeWatch often puts codes in spans with class "code"
        for sel in ["[class*='code']", "[class*='promo-code']", "code", "kbd", "[data-code]"]:
            el = card.select_one(sel)
            if el:
                raw = el.get_text(strip=True).upper()
                if re.match(r'^[A-Z0-9]{3,20}$', raw) and raw not in _SKIP_CODES:
                    return raw
        inline = re.search(
            r'(?:code|promo|coupon)[:\s]+([A-Z0-9]{4,20})\b',
            card.get_text().upper()
        )
        if inline and inline.group(1) not in _SKIP_CODES:
            return inline.group(1)
        for t in card.stripped_strings:
            t = t.strip().upper()
            if re.match(r'^[A-Z0-9]{5,18}$', t) and t not in _SKIP_CODES and re.search(r'[0-9]', t):
                return t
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
