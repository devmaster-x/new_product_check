# 🎯 Quick Reference Card

One-page reference for the Product Opportunity Radar system.

---

## 📦 What You Have

✅ **Complete Backend System** (FastAPI + Python)
- 4 data collectors (Product Hunt, Hacker News, Indie Hackers, GitHub)
- AI-powered analysis (Ollama)
- Lead scoring system
- Outreach message generator
- SQLite database
- 20+ REST API endpoints
- Full documentation

⏳ **Frontend** - Not yet built (future work)

---

## 🔑 Required Setup (One-Time)

### 1. API Keys Needed
| Key | Priority | Cost | Time | Link |
|-----|----------|------|------|------|
| Product Hunt | ⭐ CRITICAL | FREE | 30 min | [Get Key](https://api.producthunt.com/v2/oauth/applications) |
| Ollama | ⭐ CRITICAL | FREE | 30 min | [Download](https://ollama.com) |

### 2. Setup Commands
```bash
cd backend
setup.bat                    # Run once
# Edit .env with your keys
start.bat                    # Run daily
```

---

## 🚀 Common Commands

### Starting the System
```bash
# Terminal 1: Start API server
cd backend
start.bat

# Terminal 2: Start Ollama (for AI)
ollama serve
```

**API runs at:** http://localhost:8000
**Docs at:** http://localhost:8000/docs

### Daily Collection
```bash
# Collect all sources
curl -X POST "http://localhost:8000/collect/all"

# Or individual sources
curl -X POST "http://localhost:8000/collect/producthunt?first=20"
curl -X POST "http://localhost:8000/collect/hackernews?limit=30"
curl -X POST "http://localhost:8000/collect/indiehackers?limit=20"
curl -X POST "http://localhost:8000/collect/github?limit=15"
```

### Analysis
```bash
# Analyze all pending products
curl -X POST "http://localhost:8000/analyze/pending?limit=50"

# Analyze specific product
curl -X POST "http://localhost:8000/analyze/{id}"

# Quick score (no AI)
curl -X POST "http://localhost:8000/score/{id}"
```

### Viewing Results
```bash
# Dashboard stats
curl "http://localhost:8000/dashboard"

# All products
curl "http://localhost:8000/products"

# Filter products
curl "http://localhost:8000/products?source=product_hunt&min_score=75"

# Top opportunities
curl "http://localhost:8000/opportunities?min_score=80&limit=10"

# All outreach messages
curl "http://localhost:8000/outreach?status=draft"
```

### Outreach Generation
```bash
# Generate message for opportunity
curl -X POST "http://localhost:8000/outreach/generate/{opportunity_id}"

# Find contacts
curl -X POST "http://localhost:8000/contacts/find/{product_id}"
```

---

## 🌐 Browser Usage (Easier!)

Instead of command line, use the interactive docs:

**Open:** http://localhost:8000/docs

**To collect products:**
1. Find `POST /collect/all`
2. Click "Try it out"
3. Click "Execute"
4. See results!

**To view opportunities:**
1. Find `GET /opportunities`
2. Click "Try it out"
3. Set `min_score: 75`
4. Click "Execute"
5. Browse results!

---

## 📊 Key Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/collect/all` | POST | Collect from all sources |
| `/products` | GET | List products |
| `/analyze/pending` | POST | Analyze with AI |
| `/opportunities` | GET | View scored leads |
| `/outreach/generate/{id}` | POST | Create message |
| `/dashboard` | GET | See statistics |
| `/docs` | GET | Interactive API docs |

---

## 🎯 Daily Workflow

**Morning (5 min):**
```bash
cd backend
start.bat                              # Start server
# In another terminal:
ollama serve                           # Start AI
```

**Midday (2 min):**
```bash
curl -X POST "http://localhost:8000/collect/all"
curl -X POST "http://localhost:8000/analyze/pending?limit=50"
```

**Afternoon (30 min):**
1. Open http://localhost:8000/docs
2. View `/opportunities?min_score=75`
3. Generate outreach for top 5-10
4. Review and personalize messages

**Evening:**
- Send messages to founders
- Track responses
- Update database

---

## 🔧 Customization Quick Edits

### Change Your Tech Stack Match
**File:** `backend/app/scoring/lead_scorer.py`
```python
SKILL_MATCH = {
    "react": 10,
    "python": 9,
    "your_skill": 10,  # Add your skills
}
```

### Adjust Scoring Weights
**File:** `backend/app/scoring/lead_scorer.py`
```python
return (
    scores["freshness_score"] * 0.20      # Recent launches
    + scores["stack_match_score"] * 0.25  # Tech fit
    + scores["pain_score"] * 0.30         # Problems
    + scores["growth_stage_score"] * 0.25 # Stage fit
)
```

### Customize Messages
**File:** `backend/app/outreach/message_generator.py`
```python
self.your_expertise = [
    "React/Next.js development",
    # Add your services
]
```

---

## 📈 Scoring Explained

### Total Score (0-100)
Calculated from 4 components:

**1. Freshness Score (20%)**
- 100 = Launched this week
- 80 = Launched this month
- 60 = Launched this quarter
- 40 = Launched 6 months ago
- 20 = Older

**2. Stack Match Score (25%)**
- Based on keywords in description
- Matches your skills from `SKILL_MATCH`
- Higher = better tech fit

**3. Pain Score (30%)**
- High upvotes = engagement
- Many comments = active discussion
- Keywords: "beta", "feedback", etc.
- Higher = more visible problems

**4. Growth Stage Score (25%)**
- Sweet spot: 20-500 upvotes
- Recent launch (1-12 months)
- Small team, founder active

**Good scores:**
- 90+: Excellent, contact immediately
- 80-89: Very good, high priority
- 70-79: Good, worth reviewing
- 60-69: Decent, maybe contact
- <60: Skip

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Server won't start | `cd backend` → `venv\Scripts\activate` → `pip install -r requirements.txt` |
| Product Hunt empty | Check API token in `.env` |
| AI analysis fails | Start Ollama: `ollama serve` |
| "Module not found" | `pip install -r requirements.txt` |
| Database error | `del data\products.db` then restart |
| Slow analysis | Normal! AI takes ~30 sec per product |

**Quick reset:**
```bash
del data\products.db
start.bat
```

---

## 📁 File Structure

```
Product_hunt/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app ⭐
│   │   ├── collectors/          # Data sources
│   │   ├── analyzers/           # AI analysis
│   │   ├── scoring/             # Lead scoring
│   │   ├── outreach/            # Message gen
│   │   └── database/            # Models
│   ├── data/
│   │   └── products.db          # SQLite DB
│   ├── .env                     # Your API keys ⭐
│   ├── requirements.txt
│   └── *.bat                    # Helper scripts
├── GETTING_STARTED.md           # Start here ⭐
├── PROJECT_SUMMARY.md           # Full overview
├── API_GUIDE.md                 # API reference
└── API_KEYS_NEEDED.md           # Key setup guide
```

---

## 💡 Pro Tips

1. **Use browser docs** - Easier than curl: http://localhost:8000/docs
2. **Start with HN** - Works without Product Hunt key
3. **Filter by score** - Focus on 75+ opportunities
4. **Batch analysis** - Use `/analyze/pending` not one-by-one
5. **Keep Ollama running** - AI needs it
6. **Personalize messages** - Don't send generic
7. **Track responses** - Learn what works
8. **Daily schedule** - Set reminder to collect/analyze

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| **GETTING_STARTED.md** | Step-by-step setup guide |
| **PROJECT_SUMMARY.md** | Complete project overview |
| **API_GUIDE.md** | Detailed API documentation |
| **API_KEYS_NEEDED.md** | All API keys explained |
| **QUICK_REFERENCE.md** | This file (quick reference) |
| **README.md** | Technical documentation |
| **research.md** | Original strategy |

---

## 🎯 Success Metrics

Track these weekly:
- Products collected: Target 200-300/week
- Analyzed products: Target 100-150/week
- High-score opportunities (75+): Target 20-30/week
- Outreach sent: Target 10-15/week
- Responses received: Target 1-3/week
- Calls booked: Target 1-2/week
- Clients closed: Target 0.5-1/month

**Break-even:** 1 client/month at $500+ value

---

## ✅ Your Next Steps

**Today:**
1. Run `setup.bat`
2. Get Product Hunt API token
3. Install Ollama
4. Add keys to `.env`
5. Run `start.bat`
6. Test with `test_api.bat`

**This Week:**
1. Collect 100+ products
2. Analyze top 50
3. Review opportunities
4. Send 5-10 messages
5. Track responses

**Next Month:**
1. Refine scoring
2. Improve messages
3. Build frontend
4. Add automation
5. Scale up

---

## 🆘 Need Help?

**Check these in order:**
1. `GETTING_STARTED.md` - Step-by-step guide
2. `API_GUIDE.md` - API examples
3. `http://localhost:8000/docs` - Interactive testing
4. Database reset: `del data\products.db`

**Still stuck?** Review `PROJECT_SUMMARY.md` for complete details.

---

**Status:** ✅ Backend 100% Complete
**Cost:** $0/month with free tools
**Time to Launch:** 1 hour setup
**ROI:** First client pays for everything

**Let's go! 🚀**
