import re
import logging
from abc import ABC, abstractmethod
from typing import List
from models import Coupon
from curl_cffi.requests import AsyncSession

logger = logging.getLogger(__name__)


class BaseScraper(ABC):
    source_name: str = ""

    async def get_page(self, url: str) -> str:
        async with AsyncSession() as s:
            resp = await s.get(url, impersonate="chrome", timeout=20)
            resp.raise_for_status()
            return resp.text

    @abstractmethod
    async def scrape(self, query: str) -> List[Coupon]:
        pass

    @staticmethod
    def normalize_store(query: str) -> str:
        query = query.lower().strip()
        query = re.sub(r"https?://(www\.)?", "", query)
        query = re.sub(r"[./].*", "", query)
        query = re.sub(r"\s+", "", query)
        return query

    @staticmethod
    def is_site_wide(text: str) -> bool:
        keywords = ["sitewide", "site-wide", "entire site", "any order", "all orders", "everything"]
        return any(k in text.lower() for k in keywords)
