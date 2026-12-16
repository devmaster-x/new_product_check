import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.main as main
from app.database.database import Base
from app.database.models import Product, Founder, Opportunity, Outreach


@pytest.fixture
def client(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(bind=engine)
    session_factory = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    monkeypatch.setattr(main, "SessionLocal", session_factory)
    return TestClient(main.app), session_factory


def test_get_product_detail_unknown_id(client):
    response = client[0].get("/products/999/detail")
    assert response.status_code == 404


def test_get_product_detail_no_founder_opportunity_outreach(client):
    db_session = client[1]()
    product = Product(name="Test Product", url="http://test.com", source="product_hunt")
    db_session.add(product)
    db_session.commit()
    
    response = client[0].get(f"/products/{product.id}/detail")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Product"
    assert data["source"] == "product_hunt"
    assert data["founder"] is None
    assert data["opportunity"] is None
    assert data["outreach"] is None


def test_get_product_detail_hn_with_founder_opportunity_outreach(client):
    db_session = client[1]()
    product = Product(name="Test Product", url="http://test.com", source="hacker_news")
    db_session.add(product)
    db_session.commit()
    
    founder = Founder(product_id=product.id, name="jane")
    db_session.add(founder)
    db_session.commit()
    
    opportunity1 = Opportunity(product_id=product.id, score=50.0)
    opportunity2 = Opportunity(product_id=product.id, score=90.0)
    db_session.add(opportunity1)
    db_session.add(opportunity2)
    db_session.commit()
    
    outreach = Outreach(opportunity_id=opportunity2.id, message="Test message")
    db_session.add(outreach)
    db_session.commit()
    
    response = client[0].get(f"/products/{product.id}/detail")
    assert response.status_code == 200
    data = response.json()
    assert data["opportunity"]["score"] == 90.0
    assert data["founder"]["profile_url"] == "https://news.ycombinator.com/user?id=jane"
    assert data["outreach"]["message"] == "Test message"
    assert data["outreach"]["product_name"] == "Test Product"