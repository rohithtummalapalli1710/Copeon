import re
import logging
from bs4 import BeautifulSoup
from typing import List, Optional
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

_NOISE = {"Get Deal", "See Details", "Get Code", "Show Code", "Copy Code",
          "Verified", "Sale", "Exclusive", "Limited time", "Back"}
_SKIP_CODES = {"SALE", "FREE", "DEAL", "CODE", "BOGO", "OFF", "SHOP"}


class RetailMeNotScraper(BaseScraper):
    source_name = "RetailMeNot"

    async def scrape(self, query: str) -> List[Coupon]:
        store = self.normalize_store(query)
        url = f"https://www.retailmenot.com/view/{store}.com"
        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"RetailMeNot ({store}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")

        # Top offers are inside this named section
        section = soup.select_one('[data-component-name="top_offers"]')
        if not section:
            logger.info("RetailMeNot: top_offers section not found for %s", store)
            return []

        # Each real offer card has a tracking link (/out/)
        offer_cards = [
            card for card in section.select("div[class*='rounded']")
            if card.select_one('a[href*="/out/"]')
        ]

        coupons: List[Coupon] = []
        for card in offer_cards[:12]:
            tokens = [t.strip() for t in card.stripped_strings
                      if t.strip() and t.strip() not in _NOISE and not t.strip().isdigit()]

            title = self._best_title(tokens)
            if not title:
                continue

            code = self._find_code(tokens)
            discount = self._short_discount(tokens, title)
            site_wide = self.is_site_wide(title)

            conf, breakdown = calculate_confidence(
                source=self.source_name,
                is_site_wide=site_wide,
            )
            coupons.append(Coupon(
                code=code,
                discount=discount or title,
                source=self.source_name,
                source_url=url,
                confidence=conf,
                confidence_breakdown=breakdown,
                is_site_wide=site_wide,
                description=title,
                store=store,
            ))

        return coupons

    # --- helpers ---

    @staticmethod
    def _best_title(tokens: List[str]) -> str:
        # Longest token that isn't a noise word and contains more than one word
        candidates = [t for t in tokens
                      if len(t) > 20 and re.search(r'\d|off|save|free|discount', t, re.I)]
        if candidates:
            return max(candidates, key=len)
        # Fallback: just the longest token
        long_ones = [t for t in tokens if len(t) > 15]
        return max(long_ones, key=len) if long_ones else ""

    @staticmethod
    def _short_discount(tokens: List[str], title: str) -> str:
        m = re.search(r'(\d+%|\$\d+)\s*off', title, re.I)
        if m:
            return m.group(0)
        # Combine "20%" + "Off" tokens
        for i, t in enumerate(tokens):
            if re.match(r'^\d+%$', t) or re.match(r'^\$\d+$', t):
                nxt = tokens[i + 1] if i + 1 < len(tokens) else ""
                return f"{t} {nxt}".strip()
        return title[:60]

    @staticmethod
    def _find_code(tokens: List[str]) -> Optional[str]:
        for t in tokens:
            if re.match(r'^[A-Z0-9]{4,20}$', t) and t not in _SKIP_CODES:
                return t
        return None
