import csv
import os

from ..database import Founder, Product, SessionLocal

EXPORT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "exports")
CONTACTS_CSV_PATH = os.path.join(EXPORT_DIR, "product_owner_contacts.csv")

FIELDNAMES = [
    "source",
    "product",
    "product_url",
    "founder_name",
    "email",
    "linkedin_url",
    "twitter_url",
    "github_url",
]


def export_contacts_csv() -> str:
    os.makedirs(EXPORT_DIR, exist_ok=True)
    db = SessionLocal()
    try:
        products = db.query(Product).order_by(Product.source, Product.id).all()
        rows = []
        for p in products:
            f = db.query(Founder).filter(Founder.product_id == p.id).first()
            rows.append({
                "source": p.source,
                "product": p.name,
                "product_url": p.source_url or p.url,
                "founder_name": f.name if f else "",
                "email": f.email if f else "",
                "linkedin_url": f.linkedin_url if f else "",
                "twitter_url": f.twitter_url if f else "",
                "github_url": f.github_url if f else "",
            })
    finally:
        db.close()

    with open(CONTACTS_CSV_PATH, "w", newline="", encoding="utf-8-sig") as fp:
        writer = csv.DictWriter(fp, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(rows)

    return CONTACTS_CSV_PATH
