# API Usage Guide

Complete guide to using the Product Opportunity Radar API.

## Base URL
```
http://localhost:8000
```

## Interactive Documentation
FastAPI provides auto-generated interactive documentation:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

---

## 1. Data Collection Endpoints

### Collect from Product Hunt
```bash
POST /collect/producthunt?first=20
```

**Parameters:**
- `first` (optional, default=20): Number of products to fetch

**Example:**
```bash
curl -X POST "http://localhost:8000/collect/producthunt?first=20"
```

**Response:**
```json
{
  "collected": 20,
  "source": "product_hunt"
}
```

---

### Collect from Hacker News
```bash
POST /collect/hackernews?limit=30
```

**Parameters:**
- `limit` (optional, default=30): Number of Show HN posts to fetch

**Example:**
```bash
curl -X POST "http://localhost:8000/collect/hackernews?limit=30"
```

---

### Collect from Indie Hackers
```bash
POST /collect/indiehackers?limit=20
```

**Parameters:**
- `limit` (optional, default=20): Number of posts to fetch

**Example:**
```bash
curl -X POST "http://localhost:8000/collect/indiehackers?limit=20"
```

---

### Collect from GitHub Trending
```bash
POST /collect/github?limit=15
```

**Parameters:**
- `limit` (optional, default=15): Number of trending repos to fetch

**Example:**
```bash
curl -X POST "http://localhost:8000/collect/github?limit=15"
```

---

### Collect from All Sources
```bash
POST /collect/all
```

Collects from all sources at once.

**Example:**
```bash
curl -X POST "http://localhost:8000/collect/all"
```

**Response:**
```json
{
  "product_hunt": 20,
  "hacker_news": 30,
  "indie_hackers": 20,
  "github_trending": 15,
  "total": 85
}
```

---

## 2. Product Endpoints

### List Products
```bash
GET /products
```

**Parameters:**
- `source` (optional): Filter by source (product_hunt, hacker_news, indie_hackers, github_trending)
- `analyzed` (optional): Filter by analysis status (0=not analyzed, 1=analyzed)
- `min_score` (optional): Minimum opportunity score
- `limit` (optional, default=50): Maximum results

**Examples:**
```bash
# Get all products
curl "http://localhost:8000/products"

# Get unanalyzed products
curl "http://localhost:8000/products?analyzed=0"

# Get high-scoring products
curl "http://localhost:8000/products?min_score=75"

# Get Product Hunt products only
curl "http://localhost:8000/products?source=product_hunt"
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "AI Task Manager",
    "url": "https://example.com",
    "tagline": "Manage tasks with AI",
    "description": "Full description...",
    "category": "AI",
    "launch_date": "2026-07-20T10:00:00",
    "source": "product_hunt",
    "source_url": "https://www.producthunt.com/posts/...",
    "upvotes": 150,
    "comments_count": 25,
    "logo_url": "https://...",
    "score": 85.5,
    "analyzed": 1
  }
]
```

---

### Get Single Product
```bash
GET /products/{product_id}
```

**Example:**
```bash
curl "http://localhost:8000/products/1"
```

---

## 3. Analysis Endpoints

### Analyze Single Product
```bash
POST /analyze/{product_id}
```

Analyzes a product using AI to identify opportunities.

**Example:**
```bash
curl -X POST "http://localhost:8000/analyze/1"
```

**Response:**
```json
{
  "opportunity_id": 1,
  "score": 85.5,
  "outreach_angle": "I noticed users need better onboarding"
}
```

---

### Analyze Pending Products
```bash
POST /analyze/pending?limit=10
```

Analyzes all unanalyzed products.

**Parameters:**
- `limit` (optional, default=10): Max products to analyze

**Example:**
```bash
curl -X POST "http://localhost:8000/analyze/pending?limit=20"
```

**Response:**
```json
{
  "analyzed": 20,
  "results": [
    {
      "product_id": 1,
      "product_name": "AI Task Manager",
      "opportunity_id": 1,
      "score": 85.5
    }
  ]
}
```

---

### Score Product (Manual Scoring)
```bash
POST /score/{product_id}
```

Uses rule-based scoring (doesn't require AI).

**Example:**
```bash
curl -X POST "http://localhost:8000/score/1"
```

**Response:**
```json
{
  "opportunity_id": 1,
  "total_score": 82.3,
  "scores": {
    "freshness": 100.0,
    "stack_match": 85.0,
    "pain": 75.0,
    "growth_stage": 80.0
  }
}
```

---

## 4. Opportunity Endpoints

### List Opportunities
```bash
GET /opportunities
```

**Parameters:**
- `min_score` (optional, default=70.0): Minimum score threshold
- `limit` (optional, default=20): Maximum results

**Example:**
```bash
curl "http://localhost:8000/opportunities?min_score=80&limit=10"
```

**Response:**
```json
[
  {
    "id": 1,
    "product_id": 1,
    "score": 85.5,
    "pain_points": [
      "Complex onboarding process",
      "Missing mobile app",
      "Limited integrations"
    ],
    "growth_opportunities": [
      "Add Slack integration",
      "Improve mobile experience",
      "Better documentation"
    ],
    "recommended_services": [
      "React/Next.js development",
      "Mobile app development",
      "Integration development"
    ],
    "outreach_angle": "I noticed your onboarding could be simplified",
    "stack_match_score": 85.0,
    "growth_stage_score": 80.0,
    "pain_score": 75.0,
    "freshness_score": 100.0
  }
]
```

---

### Get Single Opportunity
```bash
GET /opportunities/{opportunity_id}
```

**Example:**
```bash
curl "http://localhost:8000/opportunities/1"
```

---

## 5. Outreach Endpoints

### Generate Outreach Message
```bash
POST /outreach/generate/{opportunity_id}
```

Generates personalized outreach message.

**Example:**
```bash
curl -X POST "http://localhost:8000/outreach/generate/1"
```

**Response:**
```json
{
  "subject": "Idea for improving AI Task Manager",
  "message": "Hi there,\n\nI tried AI Task Manager and was impressed by what you've built.\n\nI noticed: Complex onboarding process\n\nI noticed your onboarding could be simplified\n\nI specialize in React/Next.js development and would be happy to share a few ideas if useful.\n\nEither way, congrats on launching!\n\nBest,\n[Your Name]"
}
```

---

### List Outreach Messages
```bash
GET /outreach
```

**Parameters:**
- `status` (optional): Filter by status (draft, sent, opened, replied)
- `limit` (optional, default=20): Maximum results

**Example:**
```bash
curl "http://localhost:8000/outreach?status=draft"
```

---

## 6. Contact Endpoints

### Find Contacts for Product
```bash
POST /contacts/find/{product_id}
```

Attempts to find founder contact information.

**Example:**
```bash
curl -X POST "http://localhost:8000/contacts/find/1"
```

**Response:**
```json
{
  "name": "John Smith",
  "company": "AI Task Manager",
  "email": "john@example.com",
  "linkedin": "https://linkedin.com/in/johnsmith",
  "twitter": "https://twitter.com/johnsmith",
  "github": "https://github.com/johnsmith"
}
```

---

## 7. Dashboard Endpoint

### Get Dashboard Statistics
```bash
GET /dashboard
```

**Example:**
```bash
curl "http://localhost:8000/dashboard"
```

**Response:**
```json
{
  "total_products": 150,
  "analyzed_products": 120,
  "total_opportunities": 120,
  "high_score_opportunities": 35,
  "draft_outreach": 25
}
```

---

## Complete Workflow Example

Here's a complete workflow from collection to outreach:

```bash
# Step 1: Collect products from all sources
curl -X POST "http://localhost:8000/collect/all"

# Step 2: Analyze pending products
curl -X POST "http://localhost:8000/analyze/pending?limit=50"

# Step 3: Get high-scoring opportunities
curl "http://localhost:8000/opportunities?min_score=75&limit=10"
# Note the opportunity IDs from the response

# Step 4: Generate outreach for top opportunities
curl -X POST "http://localhost:8000/outreach/generate/1"
curl -X POST "http://localhost:8000/outreach/generate/2"
curl -X POST "http://localhost:8000/outreach/generate/3"

# Step 5: View all draft messages
curl "http://localhost:8000/outreach?status=draft"

# Step 6: Check dashboard
curl "http://localhost:8000/dashboard"
```

---

## Automation with Python

```python
import requests
import time

BASE_URL = "http://localhost:8000"

# Collect products
print("Collecting products...")
response = requests.post(f"{BASE_URL}/collect/all")
print(response.json())

# Wait a bit
time.sleep(2)

# Analyze pending products
print("\nAnalyzing products...")
response = requests.post(f"{BASE_URL}/analyze/pending", params={"limit": 50})
print(response.json())

# Get top opportunities
print("\nGetting top opportunities...")
response = requests.get(f"{BASE_URL}/opportunities", params={"min_score": 75})
opportunities = response.json()

# Generate outreach for each
print("\nGenerating outreach messages...")
for opp in opportunities[:5]:  # Top 5
    response = requests.post(f"{BASE_URL}/outreach/generate/{opp['id']}")
    print(f"Generated for opportunity {opp['id']}")

# Dashboard
print("\nDashboard:")
response = requests.get(f"{BASE_URL}/dashboard")
print(response.json())
```

---

## Automation with Schedule (Cron-like)

Create `scheduler.py`:

```python
import schedule
import time
import requests

BASE_URL = "http://localhost:8000"

def daily_collection():
    """Run daily to collect new products"""
    print("Running daily collection...")
    requests.post(f"{BASE_URL}/collect/all")
    time.sleep(5)
    requests.post(f"{BASE_URL}/analyze/pending", params={"limit": 100})
    print("Collection complete!")

# Schedule to run every day at 9 AM
schedule.every().day.at("09:00").do(daily_collection)

# Keep running
while True:
    schedule.run_pending()
    time.sleep(60)
```

---

## Error Handling

All endpoints return appropriate HTTP status codes:

- `200 OK`: Success
- `404 Not Found`: Resource not found
- `422 Unprocessable Entity`: Invalid parameters
- `500 Internal Server Error`: Server error

**Example error response:**
```json
{
  "detail": "Product not found"
}
```

---

## Rate Limiting

Consider implementing rate limiting for:
- Product Hunt API: 500 requests/hour (check their docs)
- Hacker News API: Be respectful, no official limit
- Your own API: Add rate limiting middleware if needed

---

## Tips

1. **Start with free sources**: Hacker News, Indie Hackers, GitHub don't require API keys
2. **Test small first**: Use `limit=5` when testing
3. **AI analysis is slow**: Takes ~10-30 seconds per product with Ollama
4. **Batch processing**: Use `/analyze/pending` for bulk analysis
5. **Filter smartly**: Use `min_score` to focus on best opportunities

---

## Troubleshooting

### Product Hunt returns empty
- Check your API token in `.env`
- Verify token has correct permissions
- Check API rate limits

### AI analysis fails
- Ensure Ollama is running: `ollama serve`
- Check model is downloaded: `ollama pull llama3.2:latest`
- Verify `OLLAMA_URL` in `.env`

### Database errors
- Delete `data/products.db` to reset
- Check file permissions

---

## Next Steps

1. Build a frontend dashboard
2. Add email sending integration
3. Implement CRM export
4. Add webhook notifications
5. Create scheduled jobs
6. Add more data sources
