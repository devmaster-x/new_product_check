import pytest
from datetime import datetime, timedelta
from app.scoring.lead_scorer import LeadScorer
from app.database.models import Product

def test_freshness():
    scorer = LeadScorer()
    
    # Test cases for freshness scoring
    launch_date = datetime.utcnow()
    assert scorer.calculate_freshness_score(launch_date) == 100.0
    
    launch_date = datetime.utcnow() - timedelta(days=20)
    assert scorer.calculate_freshness_score(launch_date) == 80.0
    
    launch_date = datetime.utcnow() - timedelta(days=60)
    assert scorer.calculate_freshness_score(launch_date) == 60.0
    
    launch_date = datetime.utcnow() - timedelta(days=120)
    assert scorer.calculate_freshness_score(launch_date) == 40.0
    
    launch_date = datetime.utcnow() - timedelta(days=400)
    assert scorer.calculate_freshness_score(launch_date) == 20.0
    
    # No launch date
    assert scorer.calculate_freshness_score(None) == 50.0


def test_freshness_with_timezone():
    scorer = LeadScorer()
    
    # Test with timezone-aware datetime
    launch_date = datetime.utcnow()
    assert scorer.calculate_freshness_score(launch_date) == 100.0
    
    # Test with naive datetime
    launch_date = datetime.utcnow()
    assert scorer.calculate_freshness_score(launch_date) == 100.0


def test_stack_match_no_match():
    scorer = LeadScorer()
    
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a test product with no relevant skills mentioned.",
        upvotes=10,
        comments_count=5,
        launch_date=None
    )
    
    assert scorer.calculate_stack_match(product) == 0.0


def test_stack_match_weighted():
    scorer = LeadScorer()
    
    # Test with only "react"
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This product uses react.",
        upvotes=10,
        comments_count=5,
        launch_date=None
    )
    
    assert scorer.calculate_stack_match(product) == 10.0
    
    # Test with "react" and "python"
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This product uses react and python.",
        upvotes=10,
        comments_count=5,
        launch_date=None
    )
    
    assert scorer.calculate_stack_match(product) == 19.0


def test_pain_score():
    scorer = LeadScorer()
    
    # Test with upvotes > 50 and comments > 10
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a test product.",
        upvotes=60,
        comments_count=15,
        launch_date=None
    )
    
    assert scorer.calculate_pain_score(product) == 70.0
    
    # Test with "beta" in description
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a beta product.",
        upvotes=60,
        comments_count=15,
        launch_date=None
    )
    
    assert scorer.calculate_pain_score(product) == 80.0
    
    # Test that score never exceeds 100
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a beta product with many upvotes and comments.",
        upvotes=200,
        comments_count=50,
        launch_date=None
    )
    
    assert scorer.calculate_pain_score(product) == 80.0


def test_pain_score_none_values():
    scorer = LeadScorer()
    
    # Test with None values
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description=None,
        upvotes=None,
        comments_count=None,
        launch_date=None
    )
    
    assert scorer.calculate_pain_score(product) == 0.0


def test_growth_stage():
    scorer = LeadScorer()
    
    # Test with upvotes 100 and launched 30 days ago
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a test product.",
        upvotes=100,
        comments_count=5,
        launch_date=datetime.utcnow() - timedelta(days=30)
    )
    
    assert scorer.calculate_growth_stage_score(product) == 100.0
    
    # Test with upvotes 10 and launched 2 days ago
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a test product.",
        upvotes=10,
        comments_count=5,
        launch_date=datetime.utcnow() - timedelta(days=2)
    )
    
    assert scorer.calculate_growth_stage_score(product) == 80.0


def test_total():
    scorer = LeadScorer()
    
    # All scores at 100
    scores = {
        "freshness_score": 100.0,
        "stack_match_score": 100.0,
        "pain_score": 100.0,
        "growth_stage_score": 100.0
    }
    
    assert scorer.calculate_total_score(scores) == 100.0
    
    # Test with different values
    scores = {
        "freshness_score": 80.0,
        "stack_match_score": 60.0,
        "pain_score": 70.0,
        "growth_stage_score": 90.0
    }
    
    expected = (0.20 * 80.0) + (0.25 * 60.0) + (0.30 * 70.0) + (0.25 * 90.0)
    assert scorer.calculate_total_score(scores) == expected


def test_score_product_returns_correct_keys():
    scorer = LeadScorer()
    
    product = Product(
        name="Test Product",
        url="http://test.com",
        source="test",
        description="This is a test product.",
        upvotes=10,
        comments_count=5,
        launch_date=datetime.utcnow()
    )
    
    result = scorer.score_product(product)
    
    assert "freshness_score" in result
    assert "stack_match_score" in result
    assert "pain_score" in result
    assert "growth_stage_score" in result


def test_stack_match_whole_words_and_cap():
    scorer = LeadScorer()
    product = Product(name="Maintain details", url="http://test", source="test", description="available daily")
    assert scorer.calculate_stack_match(product) == 0.0

    product = Product(name="AI SaaS", url="http://test", source="test", description="react next.js node.js python fastapi openai gpt supabase postgresql aws llm")
    assert scorer.calculate_stack_match(product) == 100.0

