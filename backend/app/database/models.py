from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship

from .database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    url = Column(String(500), nullable=False)
    tagline = Column(Text, nullable=True)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=True)
    tech_stack = Column(JSON, nullable=True)
    launch_date = Column(DateTime, nullable=True)
    source = Column(String(50), nullable=False)
    source_url = Column(String(500), nullable=True)
    upvotes = Column(Integer, default=0)
    comments_count = Column(Integer, default=0)
    logo_url = Column(String(500), nullable=True)
    score = Column(Float, default=0.0)
    analyzed = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    founder = relationship("Founder", back_populates="product", uselist=False)
    opportunities = relationship("Opportunity", back_populates="product")


class Founder(Base):
    __tablename__ = "founders"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), unique=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=True)
    linkedin_url = Column(String(500), nullable=True)
    twitter_url = Column(String(500), nullable=True)
    github_url = Column(String(500), nullable=True)
    company_name = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="founder")


class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    score = Column(Float, nullable=False)
    pain_points = Column(JSON, nullable=True)
    growth_opportunities = Column(JSON, nullable=True)
    recommended_services = Column(JSON, nullable=True)
    outreach_angle = Column(Text, nullable=True)
    stack_match_score = Column(Float, default=0.0)
    growth_stage_score = Column(Float, default=0.0)
    pain_score = Column(Float, default=0.0)
    freshness_score = Column(Float, default=0.0)
    ai_analysis = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="opportunities")
    outreach = relationship("Outreach", back_populates="opportunity", uselist=False)

    @property
    def is_fallback(self) -> bool:
        return bool((self.ai_analysis or {}).get("is_fallback", False))


class Outreach(Base):
    __tablename__ = "outreach"

    id = Column(Integer, primary_key=True, index=True)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id"), unique=True)
    subject = Column(String(500), nullable=True)
    message = Column(Text, nullable=False)
    status = Column(String(20), default="draft")
    sent_at = Column(DateTime, nullable=True)
    opened_at = Column(DateTime, nullable=True)
    replied_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    opportunity = relationship("Opportunity", back_populates="outreach")
