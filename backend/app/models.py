from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    settings = Column(JSON, default={})
    created_at = Column(DateTime, default=datetime.utcnow)

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    niche = Column(String, index=True, nullable=False)
    description = Column(Text)
    image_url = Column(String)
    retail_price = Column(Float, default=0.0)
    cost_of_goods = Column(Float, default=0.0)
    shipping_cost = Column(Float, default=0.0)
    status = Column(String, default="DISCOVERED") # DISCOVERED, VALIDATING, VALIDATED, KILLED
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    validations = relationship("Validation", back_populates="product", cascade="all, delete-orphan")
    campaigns = relationship("Campaign", back_populates="product", cascade="all, delete-orphan")
    creatives = relationship("Creative", back_populates="product", cascade="all, delete-orphan")
    suppliers = relationship("Supplier", back_populates="product", cascade="all, delete-orphan")

class Validation(Base):
    __tablename__ = "validations"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    status = Column(String, default="PENDING") # PENDING, VALIDATED, KILLED
    wps_score = Column(Float, default=0.0)
    virality_score = Column(Float, default=0.0)
    problem_score = Column(Float, default=0.0)
    margin_score = Column(Float, default=0.0)
    competition_score = Column(Float, default=0.0)
    validation_start_time = Column(DateTime, default=datetime.utcnow)
    checklist_progress = Column(JSON, default={
        "day1_lander": False,
        "day1_creatives": False,
        "day2_launch_ads": False,
        "day2_spend_first_10": False,
        "day3_analyze_kpis": False,
        "day3_kill_or_scale": False
    })
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="validations")

class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    name = Column(String, nullable=False)
    budget = Column(Float, default=0.0)
    spend = Column(Float, default=0.0)
    sales = Column(Integer, default=0)
    revenue = Column(Float, default=0.0)
    ctr = Column(Float, default=0.0)
    cpa = Column(Float, default=0.0)
    clicks = Column(Integer, default=0)
    status = Column(String, default="ACTIVE") # ACTIVE, PAUSED
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="campaigns")
    decisions = relationship("Decision", back_populates="campaign", cascade="all, delete-orphan")

class Creative(Base):
    __tablename__ = "creatives"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    title = Column(String, nullable=False)
    script_body = Column(Text, nullable=False)
    angle = Column(String) # Curiosity, Desire, Pain Point, etc.
    hook_text = Column(String)
    refresh_due = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="creatives")

class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    name = Column(String, nullable=False)
    shipping_time_days = Column(Integer, default=0)
    cost = Column(Float, default=0.0)
    reliability_rating = Column(Float, default=0.0)
    risk_level = Column(String, default="LOW") # LOW, MEDIUM, HIGH
    link = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="suppliers")

class Decision(Base):
    __tablename__ = "decisions"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=False)
    recommendation = Column(String, nullable=False) # KILL, OPTIMIZE, SCALE
    reason = Column(Text, nullable=False)
    metrics_snapshot = Column(JSON, nullable=False)
    executed_at = Column(DateTime, default=datetime.utcnow)

    campaign = relationship("Campaign", back_populates="decisions")
