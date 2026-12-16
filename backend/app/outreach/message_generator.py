from typing import Dict, Any, Optional

from ..database import Product, Opportunity, Founder, SessionLocal


class MessageGenerator:
    def __init__(self):
        self.your_expertise = [
            "React/Next.js development",
            "AI integration",
            "SaaS product growth",
            "full-stack engineering",
            "UX improvements",
        ]

    def generate_message(
        self, product: Product, opportunity: Opportunity, founder: Optional[Founder] = None
    ) -> Dict[str, str]:
        founder_name = "there"
        if founder and founder.name:
            parts = founder.name.split()
            if parts:
                founder_name = parts[0]

        pain_points = opportunity.pain_points or []
        services = opportunity.recommended_services or []
        outreach_angle = opportunity.outreach_angle or "I noticed some interesting opportunities"

        pain_text = pain_points[0] if pain_points else "areas for improvement"
        service_text = services[0] if services else "help you grow"

        subject = f"Idea for improving {product.name}"

        message = f"""Hi {founder_name},

I tried {product.name} and was impressed by what you've built.

I noticed: {pain_text}

{outreach_angle}

I specialize in {service_text} and would be happy to share a few ideas if useful.

Either way, congrats on launching!

Best,
[Your Name]"""

        return {
            "subject": subject,
            "message": message,
        }

    def save_outreach(
        self, opportunity_id: int, subject: str, message: str
    ) -> None:
        from ..database import Outreach

        db = SessionLocal()
        try:
            existing = db.query(Outreach).filter(
                Outreach.opportunity_id == opportunity_id
            ).first()
            if existing:
                existing.subject = subject
                existing.message = message
                existing.status = "draft"
                db.commit()
                return

            outreach = Outreach(
                opportunity_id=opportunity_id,
                subject=subject,
                message=message,
                status="draft",
            )
            db.add(outreach)
            db.commit()
        finally:
            db.close()

    def generate_and_save(
        self, product: Product, opportunity: Opportunity, founder: Optional[Founder] = None
    ) -> Dict[str, str]:
        result = self.generate_message(product, opportunity, founder)
        self.save_outreach(
            opportunity.id, result["subject"], result["message"]
        )
        return result
