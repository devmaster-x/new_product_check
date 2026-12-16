import re
from datetime import datetime
from typing import List, Dict, Any

from ..database import Product, Opportunity, SessionLocal


class LeadScorer:
    SKILL_MATCH = {
        "react": 10,
        "nextjs": 10,
        "next.js": 10,
        "node.js": 8,
        "nodejs": 8,
        "python": 9,
        "fastapi": 7,
        "openai": 10,
        "gpt": 10,
        "supabase": 8,
        "postgresql": 7,
        "aws": 6,
        "saas": 8,
        "ai": 10,
        "llm": 10,
    }

    WEIGHTS = {"freshness_score": 0.20, "stack_match_score": 0.25, "pain_score": 0.30, "growth_stage_score": 0.25}

    def calculate_freshness_score(self, launch_date: datetime) -> float:
        if not launch_date:
            return 50.0

        now = datetime.utcnow()
        if launch_date.tzinfo:
            now = datetime.utcnow().replace(tzinfo=None)

        days_old = (now - launch_date.replace(tzinfo=None)).days

        if days_old <= 7:
            return 100.0
        elif days_old <= 30:
            return 80.0
        elif days_old <= 90:
            return 60.0
        elif days_old <= 180:
            return 40.0
        return 20.0

    def calculate_stack_match(self, product: Product) -> float:
        text = f"{product.name} {product.tagline or ''} {product.description or ''} {product.category or ''}".lower()
        score = sum(
            points
            for skill, points in self.SKILL_MATCH.items()
            if re.search(rf"(?<![a-z0-9]){re.escape(skill)}(?![a-z0-9])", text)
        )
        return min(100.0, float(score))

    def calculate_pain_score(self, product: Product) -> float:
        score = 0.0

        if product.upvotes and product.upvotes > 50:
            score += 30
        elif product.upvotes and product.upvotes > 20:
            score += 20

        if product.comments_count and product.comments_count > 10:
            score += 40
        elif product.comments_count and product.comments_count > 5:
            score += 25

        if product.description:
            desc_lower = product.description.lower()
            pain_indicators = ["looking for feedback", "beta", "early access", "seeking users", "help us improve"]
            for indicator in pain_indicators:
                if indicator in desc_lower:
                    score += 10
                    break

        return min(100.0, score)

    def calculate_growth_stage_score(self, product: Product) -> float:
        score = 50.0

        if product.upvotes and 20 < product.upvotes < 500:
            score += 30
        elif product.upvotes and product.upvotes <= 20:
            score += 20

        if product.launch_date:
            days_old = (datetime.utcnow() - product.launch_date.replace(tzinfo=None)).days
            if 7 <= days_old <= 365:
                score += 20
            elif days_old < 7:
                score += 10

        return min(100.0, score)

    def score_product(self, product: Product) -> Dict[str, float]:
        return {
            "freshness_score": self.calculate_freshness_score(product.launch_date),
            "stack_match_score": self.calculate_stack_match(product),
            "pain_score": self.calculate_pain_score(product),
            "growth_stage_score": self.calculate_growth_stage_score(product),
        }

    def calculate_total_score(self, scores: Dict[str, float]) -> float:
        return sum(scores[key] * weight for key, weight in self.WEIGHTS.items())

    def score_and_save(self, product: Product) -> Opportunity:
        scores = self.score_product(product)
        total = self.calculate_total_score(scores)

        db = SessionLocal()
        try:
            existing = db.query(Opportunity).filter(
                Opportunity.product_id == product.id
            ).first()

            if existing:
                existing.score = total
                existing.freshness_score = scores["freshness_score"]
                existing.stack_match_score = scores["stack_match_score"]
                existing.pain_score = scores["pain_score"]
                existing.growth_stage_score = scores["growth_stage_score"]
                db.commit()
                db.refresh(existing)
                return existing

            opportunity = Opportunity(
                product_id=product.id,
                score=total,
                freshness_score=scores["freshness_score"],
                stack_match_score=scores["stack_match_score"],
                pain_score=scores["pain_score"],
                growth_stage_score=scores["growth_stage_score"],
            )
            db.add(opportunity)
            db.commit()
            db.refresh(opportunity)
            return opportunity
        finally:
            db.close()

    def get_top_opportunities(self, min_score: float = 70.0, limit: int = 10) -> List[Dict[str, Any]]:
        db = SessionLocal()
        try:
            results = (
                db.query(Opportunity, Product)
                .join(Product, Opportunity.product_id == Product.id)
                .filter(Opportunity.score >= min_score)
                .order_by(Opportunity.score.desc())
                .limit(limit)
                .all()
            )
            return [
                {
                    "opportunity": opp,
                    "product": prod,
                }
                for opp, prod in results
            ]
        finally:
            db.close()
