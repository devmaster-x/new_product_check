from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
from typing import List, Optional, Dict, Any
from pydantic import BaseModel

from .database import init_db, SessionLocal, Product, Opportunity, Outreach, Founder
from .collectors import ProductHuntCollector, HackerNewsCollector, IndieHackersCollector, GitHubTrendingCollector
from .collectors._export import export_contacts_csv, CONTACTS_CSV_PATH
from .analyzers import AIAnalyzer
from .scoring import LeadScorer
from .outreach import MessageGenerator, ContactFinder
from .jobs import JobRegistry, Job
import os
from dotenv import load_dotenv
import logging
import asyncio

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Product Opportunity Radar",
    description="AI-powered system to find and analyze new product opportunities",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ph_token = os.getenv("PRODUCT_HUNT_API_TOKEN")
ph_collector = ProductHuntCollector(token=ph_token)
hn_collector = HackerNewsCollector()
ih_collector = IndieHackersCollector()
gh_collector = GitHubTrendingCollector()
ai_analyzer = AIAnalyzer(
    ollama_url=os.getenv("OLLAMA_URL", "http://localhost:11434"),
    model=os.getenv("OLLAMA_MODEL", "llama3.2:latest")
)
lead_scorer = LeadScorer()
message_generator = MessageGenerator()
contact_finder = ContactFinder()
job_registry = JobRegistry()


class ProductResponse(BaseModel):
    id: int
    name: str
    url: str
    tagline: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    launch_date: Optional[datetime] = None
    source: str
    source_url: Optional[str] = None
    upvotes: int = 0
    comments_count: int = 0
    logo_url: Optional[str] = None
    score: float = 0.0
    analyzed: int = 0

    class Config:
        from_attributes = True


class OpportunityResponse(BaseModel):
    id: int
    product_id: int
    score: float
    pain_points: Optional[list] = None
    growth_opportunities: Optional[list] = None
    recommended_services: Optional[list] = None
    outreach_angle: Optional[str] = None
    stack_match_score: float = 0.0
    growth_stage_score: float = 0.0
    pain_score: float = 0.0
    freshness_score: float = 0.0
    is_fallback: bool = False
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class OutreachResponse(BaseModel):
    id: int
    opportunity_id: int
    subject: Optional[str] = None
    message: str
    status: str = "draft"
    product_name: Optional[str] = None
    founder_name: Optional[str] = None
    founder_email: Optional[str] = None
    founder_linkedin_url: Optional[str] = None
    founder_twitter_url: Optional[str] = None
    founder_github_url: Optional[str] = None
    founder_profile_url: Optional[str] = None

    class Config:
        from_attributes = True


class FounderResponse(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    twitter_url: Optional[str] = None
    github_url: Optional[str] = None
    company_name: Optional[str] = None
    profile_url: Optional[str] = None

    class Config:
        from_attributes = True


class ProductDetailResponse(ProductResponse):
    founder: Optional[FounderResponse] = None
    opportunity: Optional[OpportunityResponse] = None
    outreach: Optional[OutreachResponse] = None


class JobResponse(BaseModel):
    id: str
    kind: str
    status: str
    total: int = 0
    done: int = 0
    errors: List[str] = []
    result: Optional[Dict[str, Any]] = None
    created_at: datetime
    started_at: Optional[datetime] = None
    finished_at: Optional[datetime] = None


@app.post("/jobs/collect", response_model=JobResponse, status_code=202)
async def start_collect_job():
    job = job_registry.create("collect")
    asyncio.create_task(job_registry.run(job, _collect_all_work))
    return job.to_dict()


@app.post("/jobs/analyze", response_model=JobResponse, status_code=202)
async def start_analyze_job(limit: int = 50):
    job = job_registry.create("analyze")
    asyncio.create_task(job_registry.run(job, lambda j: _analyze_pending_work(limit, j)))
    return job.to_dict()


@app.get("/jobs", response_model=List[JobResponse])
def list_jobs(limit: int = 20):
    return [job.to_dict() for job in job_registry.list(limit)]


@app.get("/jobs/{job_id}", response_model=JobResponse)
def get_job(job_id: str):
    job = job_registry.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job.to_dict()


@app.get("/")
async def root():
    return {"message": "Product Opportunity Radar API", "version": "1.0.0"}


@app.post("/collect/producthunt")
async def collect_producthunt(first: int = 20):
    products = await ph_collector.collect(first)
    export_contacts_csv()
    return {"collected": len(products), "source": "product_hunt"}


@app.post("/collect/hackernews")
async def collect_hackernews(limit: int = 30):
    products = await hn_collector.collect(limit)
    export_contacts_csv()
    return {"collected": len(products), "source": "hacker_news"}


@app.post("/collect/indiehackers")
async def collect_indiehackers(limit: int = 20):
    products = await ih_collector.collect(limit)
    export_contacts_csv()
    return {"collected": len(products), "source": "indie_hackers"}


@app.post("/collect/github")
async def collect_github(limit: int = 15):
    products = await gh_collector.collect(limit)
    export_contacts_csv()
    return {"collected": len(products), "source": "github_trending"}


async def _collect_all_work(job: Optional[Job] = None) -> Dict[str, Any]:
    sources = [
        ("product_hunt", ph_collector.collect(20)),
        ("hacker_news", hn_collector.collect(30)),
        ("indie_hackers", ih_collector.collect(20)),
        ("github_trending", gh_collector.collect(15)),
    ]
    if job:
        job.total = len(sources)
    counts = {}
    errors = {}
    for name, coro in sources:
        try:
            products = await coro
            counts[name] = len(products)
        except Exception as e:
            logger.error(f"Error collecting from {name}: {e}")
            counts[name] = 0
            errors[name] = str(e)
            if job:
                job.errors.append(f"{name}: {e}")
        if job:
            job.done += 1
    export_contacts_csv()
    response = {**counts, "total": sum(counts.values())}
    if errors:
        response["errors"] = errors
    return response


async def _analyze_pending_work(limit: int, job: Optional[Job] = None) -> Dict[str, Any]:
    db = SessionLocal()
    try:
        products = (
            db.query(Product)
            .filter(Product.analyzed == 0)
            .order_by(Product.created_at.desc())
            .limit(limit)
            .all()
        )

        if not products:
            return {"analyzed": 0, "results": [], "message": "No pending products to analyze"}

        results = []
        errors = []
        
        if job:
            job.total = len(products)
        
        for product in products:
            try:
                opportunity = await ai_analyzer.analyze_and_save(product)
                if opportunity:
                    results.append({
                        "product_id": product.id,
                        "product_name": product.name,
                        "opportunity_id": opportunity.id,
                        "score": opportunity.score,
                    })
                else:
                    errors.append({
                        "product_id": product.id,
                        "product_name": product.name,
                        "error": "Analysis returned None"
                    })
            except Exception as e:
                logger.error(f"Error analyzing product {product.id} ({product.name}): {e}")
                errors.append({
                    "product_id": product.id,
                    "product_name": product.name,
                    "error": str(e)
                })
                if job:
                    job.errors.append(f"{product.id}: {e}")
            if job:
                job.done += 1

        response = {
            "analyzed": len(results),
            "results": results
        }
        
        if errors:
            response["errors"] = errors
            
        return response
    finally:
        db.close()


@app.post("/collect/all")
async def collect_all():
    return await _collect_all_work()


@app.get("/exports/contacts.csv")
async def download_contacts_csv():
    if not os.path.exists(CONTACTS_CSV_PATH):
        export_contacts_csv()
    return FileResponse(
        CONTACTS_CSV_PATH,
        media_type="text/csv",
        filename="product_owner_contacts.csv",
    )


@app.get("/products", response_model=List[ProductResponse])
def list_products(
    source: Optional[str] = None,
    analyzed: Optional[int] = None,
    min_score: Optional[float] = None,
    limit: int = 50,
):
    db = SessionLocal()
    try:
        query = db.query(Product)
        if source:
            query = query.filter(Product.source == source)
        if analyzed is not None:
            query = query.filter(Product.analyzed == analyzed)
        if min_score is not None:
            query = query.filter(Product.score >= min_score)
        return query.order_by(Product.created_at.desc()).limit(limit).all()
    finally:
        db.close()


@app.get("/products/{product_id}", response_model=ProductResponse)
def get_product(product_id: int):
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return product
    finally:
        db.close()


@app.get("/products/{product_id}/detail", response_model=ProductDetailResponse)
def get_product_detail(product_id: int):
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        founder = db.query(Founder).filter(Founder.product_id == product.id).first()
        opportunity = (
            db.query(Opportunity)
            .filter(Opportunity.product_id == product.id)
            .order_by(Opportunity.id.desc())
            .first()
        )
        outreach = (
            db.query(Outreach).filter(Outreach.opportunity_id == opportunity.id).first()
            if opportunity else None
        )
        detail = ProductDetailResponse.model_validate(product)
        if founder:
            detail.founder = FounderResponse.model_validate(founder)
            if product.source == "hacker_news" and founder.name:
                detail.founder.profile_url = f"https://news.ycombinator.com/user?id={founder.name}"
        if opportunity:
            detail.opportunity = OpportunityResponse.model_validate(opportunity)
        if outreach:
            detail.outreach = OutreachResponse.model_validate(outreach)
            detail.outreach.product_name = product.name
        return detail
    finally:
        db.close()


@app.post("/analyze/pending")
async def analyze_pending(limit: int = 10):
    try:
        return await _analyze_pending_work(limit)
    except Exception as e:
        logger.error(f"Error in analyze_pending: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/analyze/{product_id}")
async def analyze_product(product_id: int):
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        try:
            opportunity = await ai_analyzer.analyze_and_save(product)
            if not opportunity:
                raise HTTPException(
                    status_code=500,
                    detail="AI analysis failed. Make sure Ollama is running: ollama serve"
                )

            return {
                "opportunity_id": opportunity.id,
                "score": opportunity.score,
                "outreach_angle": opportunity.outreach_angle,
            }
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error analyzing product {product_id}: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Analysis failed: {str(e)}. Check if Ollama is running."
            )
    finally:
        db.close()


@app.post("/score/{product_id}")
def score_product(product_id: int):
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        opportunity = lead_scorer.score_and_save(product)
        return {
            "opportunity_id": opportunity.id,
            "total_score": opportunity.score,
            "scores": {
                "freshness": opportunity.freshness_score,
                "stack_match": opportunity.stack_match_score,
                "pain": opportunity.pain_score,
                "growth_stage": opportunity.growth_stage_score,
            },
        }
    finally:
        db.close()


@app.get("/opportunities", response_model=List[OpportunityResponse])
def list_opportunities(min_score: float = 70.0, limit: int = 20, sort_by: str = "score"):
    sort_columns = {
        "score": Opportunity.score.desc(),
        "analyzed_at": Opportunity.created_at.desc(),
    }
    order = sort_columns.get(sort_by, sort_columns["score"])

    db = SessionLocal()
    try:
        return (
            db.query(Opportunity)
            .filter(Opportunity.score >= min_score)
            .order_by(order)
            .limit(limit)
            .all()
        )
    finally:
        db.close()


@app.get("/opportunities/{opportunity_id}", response_model=OpportunityResponse)
def get_opportunity(opportunity_id: int):
    db = SessionLocal()
    try:
        opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
        if not opp:
            raise HTTPException(status_code=404, detail="Opportunity not found")
        return opp
    finally:
        db.close()


@app.post("/outreach/generate/{opportunity_id}")
def generate_outreach(opportunity_id: int):
    db = SessionLocal()
    try:
        opportunity = db.query(Opportunity).filter(
            Opportunity.id == opportunity_id
        ).first()
        if not opportunity:
            raise HTTPException(status_code=404, detail="Opportunity not found")

        product = db.query(Product).filter(
            Product.id == opportunity.product_id
        ).first()

        founder = db.query(Founder).filter(
            Founder.product_id == product.id
        ).first()

        result = message_generator.generate_and_save(product, opportunity, founder)
        return result
    finally:
        db.close()


@app.get("/outreach", response_model=List[OutreachResponse])
def list_outreach(status: Optional[str] = None, limit: int = 20):
    db = SessionLocal()
    try:
        query = db.query(Outreach)
        if status:
            query = query.filter(Outreach.status == status)
        outreach_items = query.order_by(Outreach.created_at.desc()).limit(limit).all()

        results = []
        for item in outreach_items:
            opportunity = db.query(Opportunity).filter(Opportunity.id == item.opportunity_id).first()
            product = db.query(Product).filter(Product.id == opportunity.product_id).first() if opportunity else None
            founder = db.query(Founder).filter(Founder.product_id == product.id).first() if product else None

            founder_profile_url = None
            if founder and product and product.source == "hacker_news":
                founder_profile_url = f"https://news.ycombinator.com/user?id={founder.name}"

            results.append({
                "id": item.id,
                "opportunity_id": item.opportunity_id,
                "subject": item.subject,
                "message": item.message,
                "status": item.status,
                "product_name": product.name if product else None,
                "founder_name": founder.name if founder else None,
                "founder_email": founder.email if founder else None,
                "founder_linkedin_url": founder.linkedin_url if founder else None,
                "founder_twitter_url": founder.twitter_url if founder else None,
                "founder_github_url": founder.github_url if founder else None,
                "founder_profile_url": founder_profile_url,
            })
        return results
    finally:
        db.close()


@app.post("/contacts/find/{product_id}")
async def find_contacts(product_id: int):
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        founder = await contact_finder.find_contacts(product)
        return contact_finder.get_contact_info(founder)
    finally:
        db.close()


@app.get("/dashboard")
def dashboard():
    db = SessionLocal()
    try:
        total_products = db.query(Product).count()
        analyzed_products = db.query(Product).filter(Product.analyzed == 1).count()
        total_opportunities = db.query(Opportunity).count()
        high_score_opps = db.query(Opportunity).filter(Opportunity.score >= 75).count()
        draft_outreach = db.query(Outreach).filter(Outreach.status == "draft").count()

        return {
            "total_products": total_products,
            "analyzed_products": analyzed_products,
            "total_opportunities": total_opportunities,
            "high_score_opportunities": high_score_opps,
            "draft_outreach": draft_outreach,
        }
    finally:
        db.close()
