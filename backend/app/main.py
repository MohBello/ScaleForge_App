from fastapi import FastAPI, Depends, HTTPException, status, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime

from backend.app.database import engine, Base, get_db
from backend.app.models import Product, Validation, Campaign, Creative, Supplier, Decision
from backend.app import schemas

from backend.app.services.product_engine import ProductEngine
from backend.app.services.profit_engine import ProfitEngine
from backend.app.services.supplier_engine import SupplierEngine
from backend.app.services.creative_engine import CreativeEngine
from backend.app.services.scaling_engine import ScalingEngine

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ScaleForge API",
    description="Intelligent Dropshipping Decision & Automation Engine",
    version="1.0.0"
)

# CORS setup for Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify ['http://localhost:3000']
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Local Config Cache (Settings like Gemini API Key)
settings_store = {
    "gemini_api_key": ""
}

# --- SETTINGS ENDPOINTS ---
@app.get("/api/settings", response_model=Dict[str, str])
def get_settings():
    return settings_store

@app.post("/api/settings")
def update_settings(payload: Dict[str, str]):
    if "gemini_api_key" in payload:
        settings_store["gemini_api_key"] = payload["gemini_api_key"]
    return {"status": "success", "message": "Settings updated"}


# --- PRODUCT DISCOVERY & VALIDATION ---
@app.get("/api/products/discover", response_model=List[Dict[str, Any]])
def discover_products(keyword: Optional[str] = "", niche: Optional[str] = "All"):
    """
    Simulates scraping viral products from TikTok & FB Ads Library.
    """
    return ProductEngine.scrape_discovered_products(keyword, niche)

@app.post("/api/products", response_model=schemas.ProductResponse)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    db_product = Product(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

@app.get("/api/products", response_model=List[schemas.ProductResponse])
def list_products(status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Product)
    if status:
        query = query.filter(Product.status == status)
    return query.all()

@app.get("/api/products/{product_id}", response_model=schemas.ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.put("/api/products/{product_id}", response_model=schemas.ProductResponse)
def update_product(product_id: int, product_data: schemas.ProductUpdate, db: Session = Depends(get_db)):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    for key, value in product_data.dict(exclude_unset=True).items():
        setattr(db_product, key, value)
        
    db.commit()
    db.refresh(db_product)
    return db_product

@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(db_product)
    db.commit()
    return {"status": "success", "message": "Product deleted"}


# --- WPS & VALIDATION CHECKLIST ---
@app.post("/api/validations", response_model=schemas.ValidationResponse)
def create_validation(val_input: schemas.ValidationCreate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == val_input.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Calculate WPS score
    wps = ProductEngine.calculate_wps(
        val_input.virality_score,
        val_input.problem_score,
        val_input.margin_score,
        val_input.competition_score
    )
    
    # Update product status to VALIDATING
    product.status = "VALIDATING"
    
    # Create validation record
    db_val = Validation(
        product_id=val_input.product_id,
        wps_score=wps,
        virality_score=val_input.virality_score,
        problem_score=val_input.problem_score,
        margin_score=val_input.margin_score,
        competition_score=val_input.competition_score,
        status="PENDING"
    )
    db.add(db_val)
    db.commit()
    db.refresh(db_val)
    return db_val

@app.get("/api/validations", response_model=List[schemas.ValidationResponse])
def list_validations(db: Session = Depends(get_db)):
    return db.query(Validation).all()

@app.put("/api/validations/{val_id}", response_model=schemas.ValidationResponse)
def update_validation(val_id: int, val_update: schemas.ValidationUpdate, db: Session = Depends(get_db)):
    db_val = db.query(Validation).filter(Validation.id == val_id).first()
    if not db_val:
        raise HTTPException(status_code=404, detail="Validation record not found")
        
    if val_update.status:
        db_val.status = val_update.status
        # Sync product status
        product = db.query(Product).filter(Product.id == db_val.product_id).first()
        if product:
            product.status = val_update.status
            
    if val_update.checklist_progress:
        # Merge checklist dictionary
        current_chk = dict(db_val.checklist_progress)
        current_chk.update(val_update.checklist_progress)
        db_val.checklist_progress = current_chk
        
    db.commit()
    db.refresh(db_val)
    return db_val


# --- PROFIT INTELLIGENCE ---
@app.get("/api/profit/calculate")
def calculate_profit_metrics(retail_price: float, cost_of_goods: float, shipping_cost: float, cpa: Optional[float] = 0.0):
    return ProfitEngine.calculate_metrics(retail_price, cost_of_goods, shipping_cost, cpa)

@app.get("/api/profit/recommend")
def get_pricing_recommend(cost_of_goods: float, shipping_cost: float):
    return ProfitEngine.get_pricing_recommendations(cost_of_goods, shipping_cost)


# --- SUPPLIER INTELLIGENCE ---
@app.get("/api/suppliers/compare")
def compare_suppliers(cog_base: float):
    return SupplierEngine.compare_suppliers(cog_base)

@app.get("/api/suppliers/sourcing-advice")
def get_sourcing_advice(cog_base: float, daily_sales: int):
    suppliers = SupplierEngine.compare_suppliers(cog_base)
    return SupplierEngine.get_sourcing_recommendation(daily_sales, suppliers)


# --- CREATIVE & AD CREATOR ---
@app.post("/api/creatives/tiktok-scripts")
def generate_tiktok_scripts(req: schemas.ScriptGenerationRequest):
    api_key = settings_store.get("gemini_api_key")
    return CreativeEngine.generate_tiktok_scripts(
        req.product_name, req.product_description, req.niche, api_key
    )

@app.post("/api/creatives/store-copy")
def generate_store_copy(req: schemas.CopywritingGenerationRequest):
    api_key = settings_store.get("gemini_api_key")
    return CreativeEngine.generate_store_copy(
        req.product_name, req.product_description, req.niche, api_key
    )

@app.get("/api/creatives/fatigue-check")
def check_creative_fatigue(ctr: float, frequency: float, days_running: int):
    return CreativeEngine.evaluate_ad_fatigue(ctr, frequency, days_running)


# --- SCALING & DECISION ENGINE ---
@app.post("/api/campaigns", response_model=schemas.CampaignResponse)
def create_campaign(campaign: schemas.CampaignCreate, db: Session = Depends(get_db)):
    # Calculate initial CPA if metrics exist
    cpa = 0.0
    if campaign.sales > 0:
        cpa = campaign.spend / campaign.sales
        
    db_campaign = Campaign(**campaign.dict())
    db_campaign.cpa = cpa
    db.add(db_campaign)
    db.commit()
    db.refresh(db_campaign)
    return db_campaign

@app.get("/api/campaigns", response_model=List[schemas.CampaignResponse])
def list_campaigns(db: Session = Depends(get_db)):
    return db.query(Campaign).all()

@app.put("/api/campaigns/{campaign_id}", response_model=schemas.CampaignResponse)
def update_campaign(campaign_id: int, campaign_data: schemas.CampaignUpdate, db: Session = Depends(get_db)):
    db_campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not db_campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
        
    for key, value in campaign_data.dict(exclude_unset=True).items():
        setattr(db_campaign, key, value)
        
    # Re-evaluate CPA
    if db_campaign.sales > 0:
        db_campaign.cpa = round(db_campaign.spend / db_campaign.sales, 2)
    else:
        db_campaign.cpa = 0.0
        
    db.commit()
    db.refresh(db_campaign)
    return db_campaign

@app.post("/api/campaigns/{campaign_id}/evaluate", response_model=schemas.DecisionResponse)
def evaluate_campaign(campaign_id: int, db: Session = Depends(get_db)):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
        
    product = db.query(Product).filter(Product.id == campaign.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product associated with campaign not found")
        
    # Compute break-even cpa
    break_even_cpa = product.retail_price - (product.cost_of_goods + product.shipping_cost)
    
    # Run evaluation engine
    eval_result = ScalingEngine.evaluate_campaign(
        spend=campaign.spend,
        sales=campaign.sales,
        revenue=campaign.revenue,
        ctr=campaign.ctr,
        cpa=campaign.cpa,
        break_even_cpa=break_even_cpa,
        budget=campaign.budget,
        clicks=campaign.clicks
    )
    
    # If recommendation is KILL/SCALE, update campaign state
    if eval_result["recommendation"] == "KILL":
        campaign.status = "PAUSED"
    elif eval_result["recommendation"] == "SCALE":
        campaign.budget = eval_result["next_budget"]
        
    # Save decision log
    db_decision = Decision(
        campaign_id=campaign_id,
        recommendation=eval_result["recommendation"],
        reason=eval_result["reason"] + " | Action: " + eval_result["suggested_action"],
        metrics_snapshot={
            "spend": campaign.spend,
            "sales": campaign.sales,
            "revenue": campaign.revenue,
            "ctr": campaign.ctr,
            "cpa": campaign.cpa,
            "budget": campaign.budget,
            "clicks": campaign.clicks
        }
    )
    db.add(db_decision)
    db.commit()
    db.refresh(db_decision)
    return db_decision

@app.get("/api/decisions", response_model=List[schemas.DecisionResponse])
def list_decisions(db: Session = Depends(get_db)):
    return db.query(Decision).all()


# --- OPERATIONS & SUPPORT HELPERS ---
@app.post("/api/operations/support-reply")
def get_customer_support_reply(req: schemas.SupportReplyRequest):
    """
    Returns AI customer support response templates for typical dropshipping scenarios.
    """
    templates = {
        "REFUND": (
            "Hi [Customer Name],\n\n"
            "Thank you for contacting ScaleForge Support. We are sorry to hear that the product did not meet your expectations.\n\n"
            "To make things right, we can offer you two options:\n"
            "1. A full replacement sent with expedited shipping at no extra cost.\n"
            "2. A 100% refund processed immediately back to your original payment method.\n\n"
            "Please reply back with your preference, and we will process it within 12 hours.\n\n"
            "Best regards,\n"
            "ScaleForge Operations Team"
        ),
        "DELAY": (
            "Hi [Customer Name],\n\n"
            "Thank you for your order. We are tracking your package closely.\n\n"
            "Due to high viral demand, our logistics partner experienced a brief processing backup. We can confirm your package is now cleared and in transit. Your tracking link is: [Insert Tracking Link].\n\n"
            "As an apology for the minor delay, we have credited a 15% discount code to your email for any future purchases: SOURCE15.\n\n"
            "Best regards,\n"
            "ScaleForge Customer Experience"
        ),
        "DISPUTE": (
            "Dear [Customer Name],\n\n"
            "We noticed a chargeback/payment dispute was initiated for order #[Order Number].\n\n"
            "We want to resolve this with you directly and as quickly as possible. The product was shipped on [Date] and is currently at [Location] with transit tracking. If there was any issue with the order, please let us withdraw the dispute, and we will issue a full refund immediately to avoid processing delays.\n\n"
            "Let us know how you would like to proceed.\n\n"
            "Best regards,\n"
            "Operations Manager"
        )
    }
    
    reply = templates.get(req.scenario, "Thank you for reaching out. Our support representative will contact you shortly.")
    
    # Basic replacements if payload exists
    if req.order_details:
        reply = reply.replace("[Order Number]", req.order_details)
        
    return {"reply": reply}


# --- HEALTH CHECK ---
@app.get("/api/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}
