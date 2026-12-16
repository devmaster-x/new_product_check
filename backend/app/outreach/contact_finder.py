import httpx
import re
from typing import Dict, Optional
from urllib.parse import urlparse

from ..database import Product, Founder, SessionLocal


class ContactFinder:
    def extract_domain(self, url: str) -> str:
        parsed = urlparse(url)
        domain = parsed.netloc or parsed.path
        domain = domain.replace("www.", "")
        return domain

    def guess_email_patterns(self, domain: str, founder_name: str) -> list:
        parts = founder_name.lower().split()
        if len(parts) < 2:
            return []

        first = parts[0]
        last = parts[-1]

        return [
            f"{first}@{domain}",
            f"{first}.{last}@{domain}",
            f"{first[0]}{last}@{domain}",
            f"{first}@{domain}",
        ]

    async def search_linkedin(self, company_name: str) -> Optional[str]:
        return None

    async def search_twitter(self, company_name: str) -> Optional[str]:
        return None

    async def find_contacts(self, product: Product) -> Optional[Founder]:
        db = SessionLocal()
        try:
            existing = db.query(Founder).filter(
                Founder.product_id == product.id
            ).first()
            if existing:
                return existing

            domain = self.extract_domain(product.url) if product.url else None

            founder = Founder(
                product_id=product.id,
                name=product.name + " Team",
                company_name=product.name,
                linkedin_url=None,
                twitter_url=None,
                github_url=None,
                email=None,
            )

            db.add(founder)
            db.commit()
            db.refresh(founder)
            return founder
        finally:
            db.close()

    def get_contact_info(self, founder: Founder) -> Dict[str, str]:
        return {
            "name": founder.name,
            "company": founder.company_name or "",
            "email": founder.email or "Not found",
            "linkedin": founder.linkedin_url or "Not found",
            "twitter": founder.twitter_url or "Not found",
            "github": founder.github_url or "Not found",
        }
