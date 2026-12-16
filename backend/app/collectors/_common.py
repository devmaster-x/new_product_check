from typing import Optional

from ..database import Founder, Product
from sqlalchemy.orm import Session


def save_founder(db: Session, product: Product, founder_data: Optional[dict]) -> None:
    if not founder_data or not founder_data.get("name"):
        return
    if db.query(Founder).filter(Founder.product_id == product.id).first():
        return

    db.add(Founder(
        product_id=product.id,
        name=founder_data["name"],
        email=founder_data.get("email"),
        linkedin_url=founder_data.get("linkedin_url"),
        twitter_url=founder_data.get("twitter_url"),
        github_url=founder_data.get("github_url"),
        company_name=founder_data.get("company_name"),
    ))
    db.commit()
