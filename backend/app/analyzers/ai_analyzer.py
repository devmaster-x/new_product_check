import httpx
import json
import logging
from typing import Dict, Any, Optional

from ..database import Product, Opportunity, SessionLocal
from ..scoring.lead_scorer import LeadScorer

logger = logging.getLogger(__name__)


class AIAnalyzer:
    def __init__(self, ollama_url: str = "http://localhost:11434", model: str = "llama3.2:latest"):
        self.ollama_url = ollama_url
        self.model = model
        logger.info(f"AI Analyzer initialized with model: {self.model} at {self.ollama_url}")

    def build_prompt(self, product: Product) -> str:
        return f"""Analyze this startup product and identify business opportunities.

Product Name: {product.name}
URL: {product.url}
Category: {product.category or 'Unknown'}
Tagline: {product.tagline or 'N/A'}
Description: {product.description or 'N/A'}
Upvotes: {product.upvotes}
Comments: {product.comments_count}

Based on this information, provide a JSON analysis with:
1. pain_points: List of max 3 potential user pain points, each a plain string (not an object)
2. growth_opportunities: List of max 3 growth opportunities, each a plain string (not an object)
3. recommended_services: List of max 3 services you could offer, each a plain string (not an object)
4. outreach_angle: One sentence outreach hook
5. stack_match_score: 0-100 score for tech stack match
6. growth_stage_score: 0-100 score for growth stage
7. pain_score: 0-100 score for visible pain signals
8. freshness_score: 0-100 score for launch freshness

Respond ONLY with valid JSON, no other text. pain_points, growth_opportunities, and
recommended_services must be arrays of strings, e.g. ["Users struggle with X", "Y is unclear"]."""

    async def analyze(self, product: Product) -> Optional[Dict[str, Any]]:
        prompt = self.build_prompt(product)

        # Ollama being unreachable/misconfigured must surface as an error, not a
        # silent fake analysis -- a swallowed connect/model error previously got
        # marked as "analyzed" for every product, corrupting real results.
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.ollama_url}/api/generate",
                    json={
                        "model": self.model,
                        "prompt": prompt,
                        "format": "json",
                        "stream": False,
                    },
                    timeout=120.0,
                )
                response.raise_for_status()
            except httpx.ConnectError as e:
                raise RuntimeError(
                    f"Cannot connect to Ollama at {self.ollama_url}. Is Ollama running?"
                ) from e
            except httpx.TimeoutException as e:
                raise RuntimeError(
                    f"Ollama request timed out after 120s (model={self.model})."
                ) from e
            except httpx.HTTPStatusError as e:
                raise RuntimeError(
                    f"Ollama returned {e.response.status_code} for model '{self.model}'. "
                    f"Is it pulled? (ollama pull {self.model})"
                ) from e

        result = response.json()
        response_text = result.get("response", "{}")

        try:
            analysis = json.loads(response_text)
        except json.JSONDecodeError as je:
            logger.error(f"Failed to parse JSON response: {response_text}")
            logger.error(f"JSON Error: {je}")
            # Ollama responded but not with valid JSON -- heuristic fallback is
            # reasonable here since the model was actually reachable.
            return self._get_fallback_analysis(product)

        required_fields = [
            "pain_points", "growth_opportunities", "recommended_services",
            "outreach_angle", "stack_match_score", "growth_stage_score",
            "pain_score", "freshness_score"
        ]
        for field in required_fields:
            if field not in analysis:
                if field.endswith("_score"):
                    analysis[field] = 50.0  # Default score
                elif field == "outreach_angle":
                    analysis[field] = "Potential collaboration opportunity"
                else:
                    analysis[field] = []

        # The prompt asks for plain strings, but models don't reliably comply
        # (e.g. llama3.1 sometimes returns {"description": "...", "score": N}).
        # Normalize here so every consumer can rely on list[str].
        for field in ["pain_points", "growth_opportunities", "recommended_services"]:
            analysis[field] = self._normalize_string_list(analysis[field])

        return analysis

    @staticmethod
    def _normalize_string_list(value: Any) -> list:
        if not isinstance(value, list):
            return []
        normalized = []
        for item in value:
            if isinstance(item, str):
                normalized.append(item)
            elif isinstance(item, dict):
                text = next(
                    (item[key] for key in ("description", "service", "service_name", "title", "name", "text")
                     if item.get(key)),
                    None,
                )
                normalized.append(str(text) if text else json.dumps(item))
            else:
                normalized.append(str(item))
        return normalized

    def _get_fallback_analysis(self, product: Product) -> Dict[str, Any]:
        """Provide a basic rule-based analysis when AI is unavailable"""
        return {
            "pain_points": [
                "Early stage product needs validation",
                "User acquisition challenges",
                "Product-market fit refinement"
            ],
            "growth_opportunities": [
                "Marketing and outreach support",
                "Technical improvements",
                "User experience optimization"
            ],
            "recommended_services": [
                "Product development",
                "Growth marketing",
                "User research"
            ],
            "outreach_angle": f"Noticed your recent launch of {product.name}. Would love to discuss growth opportunities.",
            "stack_match_score": 60.0,
            "growth_stage_score": 70.0,
            "pain_score": 50.0,
            "freshness_score": 80.0,
            "is_fallback": True
        }

    def save_analysis(self, product: Product, analysis: Dict[str, Any]) -> Opportunity:
        db = SessionLocal()
        try:
            total_score = LeadScorer().calculate_total_score({key: analysis.get(key, 0) for key in LeadScorer.WEIGHTS})

            # Check if opportunity already exists
            existing_opp = db.query(Opportunity).filter(
                Opportunity.product_id == product.id
            ).first()
            
            if existing_opp:
                # Update existing opportunity
                existing_opp.score = total_score
                existing_opp.pain_points = analysis.get("pain_points", [])
                existing_opp.growth_opportunities = analysis.get("growth_opportunities", [])
                existing_opp.recommended_services = analysis.get("recommended_services", [])
                existing_opp.outreach_angle = analysis.get("outreach_angle", "")
                existing_opp.stack_match_score = analysis.get("stack_match_score", 0)
                existing_opp.growth_stage_score = analysis.get("growth_stage_score", 0)
                existing_opp.pain_score = analysis.get("pain_score", 0)
                existing_opp.freshness_score = analysis.get("freshness_score", 0)
                existing_opp.ai_analysis = analysis
                opportunity = existing_opp
            else:
                # Create new opportunity
                opportunity = Opportunity(
                    product_id=product.id,
                    score=total_score,
                    pain_points=analysis.get("pain_points", []),
                    growth_opportunities=analysis.get("growth_opportunities", []),
                    recommended_services=analysis.get("recommended_services", []),
                    outreach_angle=analysis.get("outreach_angle", ""),
                    stack_match_score=analysis.get("stack_match_score", 0),
                    growth_stage_score=analysis.get("growth_stage_score", 0),
                    pain_score=analysis.get("pain_score", 0),
                    freshness_score=analysis.get("freshness_score", 0),
                    ai_analysis=analysis,
                )
                db.add(opportunity)
            
            db.commit()
            db.refresh(opportunity)

            # Update product in the same session
            db_product = db.query(Product).filter(Product.id == product.id).first()
            if db_product:
                db_product.analyzed = 1
                db_product.score = total_score
                db.commit()

            # Reload attributes before the session closes so the returned
            # instance stays usable (expire_on_commit invalidates it on every commit above)
            db.refresh(opportunity)
            db.expunge(opportunity)

            return opportunity
        except Exception as e:
            db.rollback()
            logger.error(f"Error saving analysis: {e}")
            raise
        finally:
            db.close()

    async def analyze_and_save(self, product: Product) -> Optional[Opportunity]:
        # Let failures propagate -- callers (main.py) already catch and report
        # them per-product instead of silently marking the product as analyzed.
        analysis = await self.analyze(product)
        if not analysis:
            return None
        return self.save_analysis(product, analysis)
