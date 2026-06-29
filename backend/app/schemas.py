from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# User Schemas
class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    settings: Dict[str, Any]
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True

# Product Schemas
class ProductBase(BaseModel):
    name: str
    niche: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    retail_price: Optional[float] = 0.0
    cost_of_goods: Optional[float] = 0.0
    shipping_cost: Optional[float] = 0.0
    status: Optional[str] = "DISCOVERED"

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    niche: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    retail_price: Optional[float] = None
    cost_of_goods: Optional[float] = None
    shipping_cost: Optional[float] = None
    status: Optional[str] = None

class ProductResponse(ProductBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True

# Validation Schemas
class ValidationBase(BaseModel):
    status: str = "PENDING"
    wps_score: float = 0.0
    virality_score: float = 0.0
    problem_score: float = 0.0
    margin_score: float = 0.0
    competition_score: float = 0.0
    checklist_progress: Dict[str, bool] = {
        "day1_lander": False,
        "day1_creatives": False,
        "day2_launch_ads": False,
        "day2_spend_first_10": False,
        "day3_analyze_kpis": False,
        "day3_kill_or_scale": False
    }

class ValidationCreate(BaseModel):
    product_id: int
    virality_score: float
    problem_score: float
    margin_score: float
    competition_score: float

class ValidationUpdate(BaseModel):
    status: Optional[str] = None
    wps_score: Optional[float] = None
    checklist_progress: Optional[Dict[str, bool]] = None

class ValidationResponse(ValidationBase):
    id: int
    product_id: int
    validation_start_time: datetime
    created_at: datetime
    product: Optional[ProductResponse] = None

    class Config:
        orm_mode = True
        from_attributes = True

# Campaign Schemas
class CampaignBase(BaseModel):
    name: str
    budget: float = 0.0
    spend: float = 0.0
    sales: int = 0
    revenue: float = 0.0
    ctr: float = 0.0
    cpa: float = 0.0
    clicks: int = 0
    status: str = "ACTIVE"

class CampaignCreate(CampaignBase):
    product_id: int

class CampaignUpdate(BaseModel):
    budget: Optional[float] = None
    spend: Optional[float] = None
    sales: Optional[int] = None
    revenue: Optional[float] = None
    ctr: Optional[float] = None
    cpa: Optional[float] = None
    clicks: Optional[int] = None
    status: Optional[str] = None

class CampaignResponse(CampaignBase):
    id: int
    product_id: int
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True

# Creative Schemas
class CreativeBase(BaseModel):
    title: str
    script_body: str
    angle: Optional[str] = None
    hook_text: Optional[str] = None
    refresh_due: Optional[datetime] = None

class CreativeCreate(CreativeBase):
    product_id: int

class CreativeResponse(CreativeBase):
    id: int
    product_id: int
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True

# Supplier Schemas
class SupplierBase(BaseModel):
    name: str
    shipping_time_days: int = 0
    cost: float = 0.0
    reliability_rating: float = 0.0
    risk_level: str = "LOW"
    link: Optional[str] = None

class SupplierCreate(SupplierBase):
    product_id: int

class SupplierResponse(SupplierBase):
    id: int
    product_id: int
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True

# Decision Schemas
class DecisionBase(BaseModel):
    recommendation: str
    reason: str
    metrics_snapshot: Dict[str, Any]

class DecisionCreate(DecisionBase):
    campaign_id: int

class DecisionResponse(DecisionBase):
    id: int
    campaign_id: int
    executed_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True

# AI Service Schemas
class ScriptGenerationRequest(BaseModel):
    product_name: str
    product_description: str
    niche: str
    angles: List[str] = ["Problem", "Desire", "Curiosity"]
    number_of_scripts: int = 3

class CopywritingGenerationRequest(BaseModel):
    product_name: str
    product_description: str
    niche: str

class SupportReplyRequest(BaseModel):
    scenario: str # REFUND, DELAY, DISPUTE
    customer_query: str
    order_details: Optional[str] = None
