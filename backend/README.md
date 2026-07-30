# Product Opportunity Radar 🎯

An AI-powered system to automatically discover, analyze, and generate outreach for newly launched products across multiple platforms.

## Overview

This system helps freelancers, agencies, and consultants find product opportunities by:
- 🔍 Automatically collecting new product launches from multiple sources
- 🤖 AI-powered analysis of product opportunities
- 📊 Intelligent scoring based on tech stack, growth stage, and pain signals
- ✉️ Auto-generated personalized outreach messages

## Features

### Data Collection
- **Product Hunt**: Latest launches with upvotes, comments, and maker info
- **Hacker News**: Show HN posts for developer-focused products
- **Indie Hackers**: Bootstrapped startups and solo founders
- **GitHub Trending**: Popular open-source projects

### AI Analysis
- Identifies product pain points
- Detects growth opportunities
- Recommends services to offer
- Generates outreach angles

### Lead Scoring
- **Freshness Score** (20%): How recently launched
- **Stack Match Score** (25%): Tech stack alignment with your skills
- **Pain Score** (30%): Visible problems and user feedback
- **Growth Stage Score** (25%): Sweet spot for outreach

### Outreach
- Auto-generates personalized messages
- Tracks outreach status (draft, sent, opened, replied)
- Contact finder for founders

## Tech Stack

- **Backend**: FastAPI (Python)
- **Database**: SQLite (easily upgradable to PostgreSQL)
- **AI**: Ollama (local LLM) or OpenAI API
- **Data Collection**: HTTPx, Feedparser

## Installation

### Prerequisites
1. **Python 3.9+**
2. **Ollama** (for AI analysis): https://ollama.com

### Setup

1. Clone the repository and navigate to backend:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment:
```bash
cp .env.example .env
# Edit .env with your API keys
```

5. Start Ollama (in separate terminal):
```bash
ollama pull llama3.2:latest
ollama serve
```

6. Run the server:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

## API Keys Required

### Essential (for full functionality)
- **Product Hunt API Token**: https://api.producthunt.com/v2/docs
  - Create an app
  - Generate API token
  - Add to `.env` as `PRODUCT_HUNT_API_TOKEN`

### Optional (for enhanced features)
- **Hunter.io**: For email finding (https://hunter.io)
- **Apollo.io**: For contact enrichment (https://apollo.io)
- **Crunchbase**: For funding data (https://data.crunchbase.com)

### AI Options
**Option 1: Ollama (Recommended - Free & Local)**
- Install from https://ollama.com
- Pull a model: `ollama pull llama3.2:latest`
- No API key needed!

**Option 2: OpenAI**
- Get API key from https://platform.openai.com
- Add to `.env` as `OPENAI_API_KEY`
- Update `ai_analyzer.py` to use OpenAI client

## Quick Start

### 1. Collect Products
```bash
# Collect from all sources
curl -X POST "http://localhost:8000/collect/all"

# Or collect from specific sources
curl -X POST "http://localhost:8000/collect/producthunt?first=20"
curl -X POST "http://localhost:8000/collect/hackernews?limit=30"
curl -X POST "http://localhost:8000/collect/indiehackers?limit=20"
curl -X POST "http://localhost:8000/collect/github?limit=15"
```

### 2. View Products
```bash
# List all products
curl "http://localhost:8000/products"

# Filter by source
curl "http://localhost:8000/products?source=product_hunt"

# Filter by score
curl "http://localhost:8000/products?min_score=75"
```

### 3. Analyze Products
```bash
# Analyze all pending products
curl -X POST "http://localhost:8000/analyze/pending?limit=10"

# Analyze specific product
curl -X POST "http://localhost:8000/analyze/1"
```

### 4. View Opportunities
```bash
# Get high-scoring opportunities
curl "http://localhost:8000/opportunities?min_score=70"

# Get specific opportunity
curl "http://localhost:8000/opportunities/1"
```

### 5. Generate Outreach
```bash
# Generate message for opportunity
curl -X POST "http://localhost:8000/outreach/generate/1"

# List all draft messages
curl "http://localhost:8000/outreach?status=draft"
```

### 6. Dashboard
```bash
# Get overview stats
curl "http://localhost:8000/dashboard"
```

## API Endpoints

### Collection
- `POST /collect/producthunt` - Collect from Product Hunt
- `POST /collect/hackernews` - Collect from Hacker News
- `POST /collect/indiehackers` - Collect from Indie Hackers
- `POST /collect/github` - Collect from GitHub Trending
- `POST /collect/all` - Collect from all sources

### Products
- `GET /products` - List products (with filters)
- `GET /products/{product_id}` - Get product details

### Analysis
- `POST /analyze/{product_id}` - Analyze single product
- `POST /analyze/pending` - Analyze unanalyzed products

### Opportunities
- `GET /opportunities` - List opportunities
- `GET /opportunities/{opportunity_id}` - Get opportunity details

### Outreach
- `POST /outreach/generate/{opportunity_id}` - Generate message
- `GET /outreach` - List outreach messages

### Contacts
- `POST /contacts/find/{product_id}` - Find contact info

### Dashboard
- `GET /dashboard` - Get overview statistics

## Database Schema

### Products
- Product information (name, URL, description, category)
- Launch date and source
- Engagement metrics (upvotes, comments)
- Score and analysis status

### Founders
- Founder/maker information
- Contact details (email, LinkedIn, Twitter, GitHub)
- Company information

### Opportunities
- Opportunity score (0-100)
- Pain points and growth opportunities
- Recommended services
- Outreach angle
- Individual scoring components

### Outreach
- Subject and message
- Status tracking
- Engagement timestamps

## Customization

### 1. Adjust Your Tech Stack Match
Edit `backend/app/scoring/lead_scorer.py`:
```python
SKILL_MATCH = {
    "react": 10,
    "nextjs": 10,
    "python": 9,
    "your_skill": 10,  # Add your skills
}
```

### 2. Modify Scoring Weights
Edit scoring weights in `LeadScorer.calculate_total_score()`:
```python
return (
    scores["freshness_score"] * 0.20
    + scores["stack_match_score"] * 0.25
    + scores["pain_score"] * 0.30
    + scores["growth_stage_score"] * 0.25
)
```

### 3. Customize Outreach Messages
Edit `backend/app/outreach/message_generator.py` to change:
- Your expertise areas
- Message templates
- Subject lines

## Workflow Example

```bash
# Daily workflow (automate with cron/scheduler)

# 1. Collect new products
curl -X POST "http://localhost:8000/collect/all"

# 2. Analyze them
curl -X POST "http://localhost:8000/analyze/pending?limit=50"

# 3. Get top opportunities
curl "http://localhost:8000/opportunities?min_score=75&limit=10"

# 4. Generate outreach for top 5
for i in {1..5}; do
  curl -X POST "http://localhost:8000/outreach/generate/$i"
done

# 5. Review in dashboard
curl "http://localhost:8000/dashboard"
```

## Development

### Project Structure
```
backend/
├── app/
│   ├── analyzers/       # AI analysis logic
│   ├── collectors/      # Data collection from sources
│   ├── database/        # Models and database setup
│   ├── outreach/        # Message generation
│   ├── scoring/         # Lead scoring logic
│   └── main.py          # FastAPI app
├── data/                # SQLite database
├── requirements.txt
└── .env
```

### Running Tests
```bash
# Add tests in tests/ directory
pytest
```

### Adding New Data Sources

1. Create collector in `app/collectors/new_source.py`
2. Follow pattern from existing collectors
3. Add to `__init__.py`
4. Add endpoint in `main.py`

## Deployment

### Option 1: Railway
```bash
# Install Railway CLI
npm install -g railway

# Login and deploy
railway login
railway init
railway up
```

### Option 2: Render
1. Connect your GitHub repo
2. Set environment variables
3. Deploy

### Option 3: Docker
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## Roadmap

- [ ] Add Crunchbase integration for funding data
- [ ] Add YC companies collector
- [ ] Implement email verification
- [ ] Add webhook notifications
- [ ] Build frontend dashboard
- [ ] Add automated scheduling
- [ ] Implement contact enrichment
- [ ] Add A/B testing for messages
- [ ] Export to CSV/CRM
- [ ] Add analytics and reporting

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.

## Support

For issues or questions, please open a GitHub issue.
