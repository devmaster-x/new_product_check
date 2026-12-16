import pytest
from app.database.models import Product, Opportunity
from app.analyzers.ai_analyzer import AIAnalyzer

def test_get_fallback_analysis_returns_is_fallback_true():
    analyzer = AIAnalyzer()
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a test product.",
        upvotes=10,
        comments_count=5,
        launch_date=None
    )
    
    analysis = analyzer._get_fallback_analysis(product)
    
    assert analysis["is_fallback"] is True
    assert analysis["stack_match_score"] == 60.0
    assert analysis["growth_stage_score"] == 70.0
    assert analysis["pain_score"] == 50.0
    assert analysis["freshness_score"] == 80.0

def test_opportunity_is_fallback_true():
    opportunity = Opportunity(score=1.0, ai_analysis={"is_fallback": True})
    assert opportunity.is_fallback is True

def test_opportunity_is_fallback_false():
    opportunity = Opportunity(score=1.0, ai_analysis=None)
    assert opportunity.is_fallback is False
    
    opportunity = Opportunity(score=1.0, ai_analysis={"pain_points": []})
    assert opportunity.is_fallback is False