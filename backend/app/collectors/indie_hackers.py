import feedparser
from datetime import datetime
from typing import List

from ..database import Product, SessionLocal


class IndieHackersCollector:
    RSS_URL = "https://www.indiehackers.com/rss.xml"

    async def fetch_posts(self, limit: int = 20) -> List[dict]:
        feed = feedparser.parse(self.RSS_URL)
        status = feed.get("status")
        if status and status >= 400:
            raise RuntimeError(f"{self.RSS_URL} returned HTTP {status}")
        if feed.get("bozo") and not feed.get("entries"):
            raise RuntimeError(
                f"Failed to parse feed from {self.RSS_URL}: {feed.get('bozo_exception')}"
            )
        items = feed.get("entries", [])[:limit]
        return [self.parse_item(item) for item in items]

    def parse_item(self, item: dict) -> dict:
        title = item.get("title", "")
        link = item.get("link", "")
        summary = item.get("summary", "")
        published = item.get("published_parsed")

        launch_date = datetime(*published[:6]) if published else datetime.utcnow()

        return {
            "name": title,
            "url": link,
            "tagline": "",
            "description": summary,
            "category": self._extract_category(title),
            "launch_date": launch_date,
            "source": "indie_hackers",
            "source_url": link,
            "upvotes": 0,
            "comments_count": 0,
            "logo_url": None,
            "founders": [],
        }

    def _extract_category(self, title: str) -> str:
        t = title.lower()
        if any(kw in t for kw in ["ai", "llm", "gpt", "machine learning"]):
            return "AI"
        elif any(kw in t for kw in ["saas", "tool", "app", "platform"]):
            return "SaaS"
        elif any(kw in t for kw in ["api", "sdk", "library"]):
            return "Developer Tools"
        return "Technology"

    def save_products(self, products: List[dict]) -> List[Product]:
        db = SessionLocal()
        saved = []
        try:
            for p in products:
                existing = db.query(Product).filter(Product.url == p["url"]).first()
                if existing:
                    saved.append(existing)
                    continue
                product = Product(
                    name=p["name"],
                    url=p["url"],
                    tagline=p["tagline"],
                    description=p["description"],
                    category=p["category"],
                    launch_date=p["launch_date"],
                    source=p["source"],
                    source_url=p["source_url"],
                    upvotes=p["upvotes"],
                    comments_count=p["comments_count"],
                    logo_url=p["logo_url"],
                )
                db.add(product)
                db.commit()
                db.refresh(product)
                saved.append(product)
        finally:
            db.close()
        return saved

    async def collect(self, limit: int = 20) -> List[Product]:
        products = await self.fetch_posts(limit)
        return self.save_products(products)
