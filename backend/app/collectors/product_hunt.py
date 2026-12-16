import httpx
from datetime import datetime
from typing import List, Optional

from ..database import Product, SessionLocal
from ._common import save_founder


class ProductHuntCollector:
    BASE_URL = "https://api.producthunt.com/v2/api/graphql"

    def __init__(self, token: Optional[str] = None):
        self.token = token
        self.headers = {}
        if token:
            self.headers["Authorization"] = f"Bearer {token}"

    async def fetch_posts(self, first: int = 20) -> List[dict]:
        query = """
        query($first: Int!) {
            posts(first: $first, order: VOTES) {
                edges {
                    node {
                        id
                        name
                        tagline
                        description
                        url
                        votesCount
                        commentsCount
                        createdAt
                        website
                        thumbnail {
                            url
                        }
                        topics {
                            edges {
                                node {
                                    name
                                }
                            }
                        }
                        makers {
                            id
                            name
                            headline
                            profileImage
                        }
                    }
                }
            }
        }
        """

        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.BASE_URL,
                json={"query": query, "variables": {"first": first}},
                headers=self.headers,
                timeout=30.0,
            )
            response.raise_for_status()
            data = response.json()
            return data.get("data", {}).get("posts", {}).get("edges", [])

    def parse_post(self, edge: dict) -> dict:
        node = edge["node"]
        topics = [
            t["node"]["name"]
            for t in node.get("topics", {}).get("edges", [])
        ]
        makers = node.get("makers", [])

        return {
            "name": node["name"],
            "url": node.get("website") or node.get("url", ""),
            "tagline": node.get("tagline", ""),
            "description": node.get("description", ""),
            "category": topics[0] if topics else None,
            "launch_date": datetime.fromisoformat(
                node["createdAt"].replace("Z", "+00:00")
            ),
            "source": "product_hunt",
            "source_url": f"https://www.producthunt.com/posts/{node['id']}",
            "upvotes": node.get("votesCount", 0),
            "comments_count": node.get("commentsCount", 0),
            "logo_url": (node.get("thumbnail") or {}).get("url"),
            "founders": [
                {
                    "name": m.get("name", ""),
                    "company_name": node["name"],
                    "linkedin_url": None,
                    "twitter_url": None,
                }
                for m in makers
                if m.get("name")
            ],
        }

    def save_products(self, products: List[dict]) -> List[Product]:
        db = SessionLocal()
        saved = []
        try:
            for p in products:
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

    async def collect(self, first: int = 20) -> List[Product]:
        edges = await self.fetch_posts(first)
        parsed = [self.parse_post(e) for e in edges]
        return self.save_products(parsed)
