import html
import httpx
import re
from datetime import datetime
from typing import List, Optional

from ..database import Product, SessionLocal
from ._common import save_founder


class HackerNewsCollector:
    BASE_URL = "https://hacker-news.firebaseio.com/v0"
    SHOW_HN_URL = f"{BASE_URL}/showstories.json"
    ITEM_URL = f"{BASE_URL}/item/{{item_id}}.json"
    USER_URL = f"{BASE_URL}/user/{{username}}.json"

    async def fetch_show_hn(self, limit: int = 30) -> List[dict]:
        async with httpx.AsyncClient() as client:
            response = await client.get(self.SHOW_HN_URL, timeout=30.0)
            response.raise_for_status()
            item_ids = response.json()[:limit]

            items = []
            for item_id in item_ids:
                item_response = await client.get(
                    self.ITEM_URL.format(item_id=item_id), timeout=10.0
                )
                if item_response.status_code == 200:
                    item_data = item_response.json()
                    if item_data and item_data.get("type") == "story":
                        item_data["_author_about"] = await self.fetch_user_about(
                            client, item_data.get("by")
                        )
                        items.append(item_data)
            return items

    async def fetch_user_about(self, client: httpx.AsyncClient, username: Optional[str]) -> Optional[str]:
        if not username:
            return None
        try:
            response = await client.get(self.USER_URL.format(username=username), timeout=10.0)
            if response.status_code == 200:
                user_data = response.json()
                return (user_data or {}).get("about")
        except httpx.RequestError:
            pass
        return None

    def _extract_contact_links(self, about_html: str) -> dict:
        if not about_html:
            return {}
        # HN's "about" field HTML-entity-encodes slashes (https:&#x2F;&#x2F;...)
        # and emails are usually plain text, not mailto: links.
        text = html.unescape(about_html)

        mailto = re.search(r'mailto:([^"\'>\s]+)', text)
        plain_email = re.search(r'[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}', text)
        email = mailto.group(1) if mailto else (plain_email.group(0) if plain_email else None)

        github = re.search(r'https?://(?:www\.)?github\.com/[A-Za-z0-9_-]+', text)
        twitter = re.search(r'https?://(?:www\.)?(?:twitter|x)\.com/[A-Za-z0-9_]+', text)
        linkedin = re.search(r'https?://(?:www\.)?linkedin\.com/in/[A-Za-z0-9_-]+', text)
        return {
            "email": email,
            "github_url": github.group(0) if github else None,
            "twitter_url": twitter.group(0) if twitter else None,
            "linkedin_url": linkedin.group(0) if linkedin else None,
        }

    def parse_item(self, item: dict) -> dict:
        url = item.get("url", "")
        timestamp = item.get("time", 0)
        title = item.get("title", "")
        username = item.get("by")

        founders = []
        if username:
            contact = self._extract_contact_links(item.get("_author_about") or "")
            founders.append({
                "name": username,
                "email": contact.get("email"),
                "linkedin_url": contact.get("linkedin_url"),
                "twitter_url": contact.get("twitter_url"),
                "github_url": contact.get("github_url"),
            })

        return {
            "name": title,
            "url": url,
            "tagline": "",
            "description": item.get("text", ""),
            "category": self._extract_category(title),
            "launch_date": datetime.fromtimestamp(timestamp),
            "source": "hacker_news",
            "source_url": f"https://news.ycombinator.com/item?id={item.get('id')}",
            "upvotes": item.get("score", 0),
            "comments_count": item.get("descendants", 0),
            "logo_url": None,
            "founders": founders,
        }

    def _extract_category(self, title: str) -> str:
        title_lower = title.lower()
        if any(kw in title_lower for kw in ["ai", "llm", "gpt", "machine learning", "neural"]):
            return "AI"
        elif any(kw in title_lower for kw in ["saas", "tool", "app", "platform"]):
            return "SaaS"
        elif any(kw in title_lower for kw in ["api", "sdk", "library", "framework"]):
            return "Developer Tools"
        elif any(kw in title_lower for kw in ["open source", "github", "repo"]):
            return "Open Source"
        return "Technology"

    def save_products(self, products: List[dict]) -> List[Product]:
        db = SessionLocal()
        saved = []
        try:
            for p in products:
                if not p["url"]:
                    continue

                founders = p.get("founders") or []
                founder_data = founders[0] if founders else None

                existing = db.query(Product).filter(Product.url == p["url"]).first()
                if existing:
                    existing.upvotes = p["upvotes"]
                    existing.comments_count = p["comments_count"]
                    db.commit()
                    save_founder(db, existing, founder_data)  # backfills products collected before founder capture existed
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
                save_founder(db, product, founder_data)
                saved.append(product)
        finally:
            db.close()
        return saved

    async def collect(self, limit: int = 30) -> List[Product]:
        items = await self.fetch_show_hn(limit)
        parsed = [self.parse_item(item) for item in items]
        return self.save_products(parsed)
