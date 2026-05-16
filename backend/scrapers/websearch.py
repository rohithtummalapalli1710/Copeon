import re
import logging
from bs4 import BeautifulSoup
from typing import List
from .base import BaseScraper
from models import Coupon
from confidence import calculate_confidence

logger = logging.getLogger(__name__)

# Coupon-like pattern: 4-20 char uppercase alphanumeric
_CODE_RE = re.compile(r'\b([A-Z]{2,}[0-9]{0,6}|[A-Z0-9]{6,20})\b')
_SKIP = {
    "HTTP", "HTML", "FREE", "SALE", "DEAL", "SHOP", "SAVE", "CODE", "CODES",
    "COPY", "OFF", "GET", "USE", "APPLY", "PROMO", "HERE", "MORE", "COUPON",
    "VIEW", "CLICK", "LINK", "SITE", "GOTO", "OPEN", "WITH", "COUPONS",
    "DISCOUNT", "DISCOUNTS", "OFFER", "OFFERS", "LATEST", "TODAY", "BEST",
    "FIND", "FROM", "SHOP", "SAVE", "DEALS", "VERIFIED", "ACTIVE",
}
_DISCOUNT_RE = re.compile(r'(\d+%\s*off|\$\d+\s*off|free\s+shipping|bogo)', re.I)


class WebSearchScraper(BaseScraper):
    source_name = "Web Search"

    async def scrape(self, query: str) -> List[Coupon]:
        clean = self.normalize_store(query)
        from urllib.parse import quote_plus
        search_q = f"{query} coupon codes promo codes {clean}.com"
        url = f"https://html.duckduckgo.com/html/?q={quote_plus(search_q)}"

        try:
            html = await self.get_page(url)
        except Exception as e:
            logger.warning(f"WebSearch ({query}): {e}")
            return []

        soup = BeautifulSoup(html, "lxml")
        coupons: List[Coupon] = []
        seen_codes: set = set()

        # DuckDuckGo HTML results: each result is in .result or .web-result
        results = soup.select(".result, .web-result, [class*='result']")

        for result in results[:10]:
            snippet_el = result.select_one(".result__snippet, .result__body, [class*='snippet']")
            title_el = result.select_one(".result__title, .result__a, h2")
            link_el = result.select_one("a[href]")

            snippet = snippet_el.get_text(" ", strip=True) if snippet_el else ""
            title = title_el.get_text(strip=True) if title_el else ""
            source_url = link_el.get("href", url) if link_el else url

            if not snippet and not title:
                continue

            full_text = f"{title} {snippet}"

            # Extract coupon codes from snippet — must contain a digit to avoid plain English words
            codes_found = [
                m for m in _CODE_RE.findall(full_text.upper())
                if m not in _SKIP and len(m) >= 5 and re.search(r'[0-9]', m)
            ]

            # Extract discount descriptions
            discounts = _DISCOUNT_RE.findall(full_text)

            if codes_found:
                for code in codes_found[:2]:
                    if code in seen_codes:
                        continue
                    seen_codes.add(code)
                    discount_str = discounts[0] if discounts else "Discount available"
                    is_site_wide = self.is_site_wide(full_text)
                    conf, breakdown = calculate_confidence(
                        source=self.source_name,
                        is_site_wide=is_site_wide,
                    )
                    coupons.append(Coupon(
                        code=code,
                        discount=discount_str.strip(),
                        source=f"Web Search ({_domain(source_url)})",
                        source_url=source_url,
                        confidence=conf,
                        confidence_breakdown=breakdown,
                        is_site_wide=is_site_wide,
                        description=snippet[:200] if snippet else title[:200],
                        store=clean,
                    ))
            elif discounts:
                # Deal/sale found without a code
                discount_str = discounts[0]
                if discount_str not in seen_codes:
                    seen_codes.add(discount_str)
                    is_site_wide = self.is_site_wide(full_text)
                    conf, breakdown = calculate_confidence(
                        source=self.source_name,
                        is_site_wide=is_site_wide,
                    )
                    coupons.append(Coupon(
                        code=None,
                        discount=discount_str.strip(),
                        source=f"Web Search ({_domain(source_url)})",
                        source_url=source_url,
                        confidence=conf,
                        confidence_breakdown=breakdown,
                        is_site_wide=is_site_wide,
                        description=snippet[:200] if snippet else title[:200],
                        store=clean,
                    ))

        return coupons[:10]


def _domain(url: str) -> str:
    m = re.search(r'https?://(?:www\.)?([^/]+)', url)
    return m.group(1) if m else "web"
