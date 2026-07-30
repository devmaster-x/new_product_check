# 🚀 Getting Started - Quick Checklist

Follow this step-by-step checklist to get your Product Opportunity Radar running in 15 minutes.

---

## ✅ Pre-Flight Checklist

### 1. Check Python Installation
```bash
python --version
```
✅ Should show Python 3.9 or higher

If not installed:
- Download from https://python.org
- During installation, check "Add Python to PATH"

---

## 🔧 Setup Steps

### 2. Run Setup Script
```bash
cd backend
setup.bat
```

What this does:
- ✅ Creates virtual environment
- ✅ Installs all dependencies
- ✅ Creates .env configuration file

**Expected output**: "Setup Complete!"

---

### 3. Get Product Hunt API Token

**Why?** Required to collect Product Hunt launches (best source)

**Steps:**
1. Go to: https://api.producthunt.com/v2/oauth/applications
2. Sign in with Product Hunt account
3. Click "Create an application"
4. Fill in:
   - Name: "Product Opportunity Radar"
   - Redirect URI: http://localhost:8000
5. Click "Create"
6. Copy the **API Token**

**Save this token** - you'll need it next!

---

### 4. Install Ollama (For AI Features)

**Why?** Powers the AI analysis (100% free, runs locally)

**Steps:**
1. Go to: https://ollama.com
2. Download for Windows
3. Install it (simple installer)
4. Open Command Prompt and run:
```bash
ollama pull llama3.2:latest
```

This downloads the AI model (~2GB, takes a few minutes)

**Test it works:**
```bash
ollama serve
```

Keep this running in a separate terminal!

---

### 5. Configure Environment

Open `backend\.env` in notepad and edit:

```env
# Add your Product Hunt token here
PRODUCT_HUNT_API_TOKEN=paste_your_token_here

# Ollama settings (keep as-is if you followed step 4)
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:latest
```

Save the file.

---

### 6. Start the Server

```bash
cd backend
start.bat
```

**You should see:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

✅ Server is running!

---

### 7. Test It Works

**Open a new terminal** (keep server running) and run:
```bash
cd backend
test_api.bat
```

Or manually test:
```bash
# Test API is alive
curl http://localhost:8000/

# Collect some products (no API key needed)
curl -X POST "http://localhost:8000/collect/hackernews?limit=5"

# View them
curl http://localhost:8000/products

# Check dashboard
curl http://localhost:8000/dashboard
```

---

## 🎯 First Real Run

### 8. Collect Products from All Sources

```bash
curl -X POST "http://localhost:8000/collect/all"
```

**What this does:**
- Fetches 20 products from Product Hunt
- Fetches 30 Show HN posts from Hacker News
- Fetches 20 posts from Indie Hackers
- Fetches 15 repos from GitHub Trending

**Takes:** ~30 seconds

---

### 9. Analyze with AI

```bash
curl -X POST "http://localhost:8000/analyze/pending?limit=10"
```

**What this does:**
- Analyzes first 10 products with AI
- Identifies pain points
- Scores opportunities
- Generates outreach angles

**Takes:** ~5-10 minutes (AI is slow but thorough)

**⚠️ Make sure Ollama is running!** (`ollama serve`)

---

### 10. View Top Opportunities

```bash
curl "http://localhost:8000/opportunities?min_score=75&limit=5"
```

**What you'll see:**
```json
[
  {
    "id": 1,
    "product_id": 5,
    "score": 87.3,
    "pain_points": ["Complex onboarding", "Missing mobile app"],
    "recommended_services": ["React development", "UX improvement"],
    "outreach_angle": "I noticed your onboarding could be simplified"
  }
]
```

---

### 11. Generate Outreach Messages

For each opportunity ID from previous step:

```bash
curl -X POST "http://localhost:8000/outreach/generate/1"
```

**What you get:**
```json
{
  "subject": "Idea for improving ProductName",
  "message": "Hi there,\n\nI tried ProductName and was impressed...\n\n[Personalized message based on AI analysis]"
}
```

---

### 12. View Everything in Browser

Open your browser and visit:

**Interactive API Docs:**
http://localhost:8000/docs

Here you can:
- ✅ See all endpoints
- ✅ Test them directly in browser
- ✅ See request/response formats
- ✅ No command line needed!

**Try it:**
1. Click on `GET /products`
2. Click "Try it out"
3. Click "Execute"
4. See the results!

---

## 🎉 Success Checklist

You should now have:
- ✅ Server running at http://localhost:8000
- ✅ Products collected from 4 sources
- ✅ AI analysis working
- ✅ Opportunity scores calculated
- ✅ Outreach messages generated
- ✅ Data stored in database (`data/products.db`)

---

## 🔁 Daily Workflow

Once set up, your daily workflow is simple:

**Morning (5 minutes):**
```bash
# Start server
cd backend
start.bat

# Start Ollama (in another terminal)
ollama serve
```

**Midday (1 minute):**
```bash
# Collect new products
curl -X POST "http://localhost:8000/collect/all"

# Analyze them
curl -X POST "http://localhost:8000/analyze/pending?limit=50"
```

**Afternoon (10 minutes):**
```bash
# Get top opportunities
curl "http://localhost:8000/opportunities?min_score=75"

# Review in browser
open http://localhost:8000/docs
```

**Evening (30 minutes):**
- Generate outreach messages
- Personalize them
- Send to founders
- Track responses

---

## 📊 Using the Browser Interface

The easiest way to use the system:

### 1. Open API Docs
http://localhost:8000/docs

### 2. Navigate Sections
- **Collection** - Collect products
- **Products** - View collected products
- **Analysis** - Run AI analysis
- **Opportunities** - View scored opportunities
- **Outreach** - Generate messages
- **Dashboard** - See statistics

### 3. Example: Collecting Products
1. Find `POST /collect/all`
2. Click to expand
3. Click "Try it out"
4. Click "Execute"
5. See results below

### 4. Example: Viewing Opportunities
1. Find `GET /opportunities`
2. Click to expand
3. Click "Try it out"
4. Set `min_score` to 75
5. Set `limit` to 10
6. Click "Execute"
7. See top opportunities!

---

## ❓ Troubleshooting

### Problem: "curl is not recognized"
**Solution:** Use the browser interface instead (http://localhost:8000/docs)

### Problem: Product Hunt returns empty
**Solution:** 
- Check your API token in `.env`
- Make sure you saved the file
- Restart the server

### Problem: AI analysis fails
**Solution:**
1. Check Ollama is running: `curl http://localhost:11434/api/tags`
2. If not, run: `ollama serve`
3. Make sure model is downloaded: `ollama pull llama3.2:latest`

### Problem: Server won't start
**Solution:**
```bash
# Make sure you're in the right directory
cd backend

# Activate virtual environment
venv\Scripts\activate

# Try running directly
python -m uvicorn app.main:app --reload
```

### Problem: "Module not found"
**Solution:**
```bash
cd backend
venv\Scripts\activate
pip install -r requirements.txt
```

---

## 🆘 Need Help?

### Check These First:
1. ✅ Python 3.9+ installed: `python --version`
2. ✅ In correct directory: `cd backend`
3. ✅ Virtual environment activated: `venv\Scripts\activate`
4. ✅ Dependencies installed: `pip list | findstr fastapi`
5. ✅ .env file exists and has API token
6. ✅ Ollama is running: `curl http://localhost:11434`

### Quick Reset:
```bash
# Stop server (Ctrl+C)
# Delete database
del data\products.db

# Restart
start.bat
```

### Full Reset:
```bash
# Delete virtual environment
rmdir /s venv

# Run setup again
setup.bat
```

---

## 🎯 What's Next?

### Today:
- ✅ Get familiar with the API docs
- ✅ Collect your first batch of products
- ✅ Run AI analysis
- ✅ Review opportunities

### This Week:
- Customize scoring for your skills
- Adjust message templates
- Test outreach with a few products
- Track what works

### Next:
- Build a frontend dashboard (React/Next.js)
- Add email automation
- Set up daily scheduled runs
- Integrate with your CRM

---

## 📚 Documentation

- **PROJECT_SUMMARY.md** - Complete project overview
- **README.md** - Detailed system documentation
- **API_GUIDE.md** - API reference with examples
- **research.md** - Strategy and approach

---

## ✨ You're Ready!

You now have a fully functional product opportunity discovery system!

**Core loop:**
1. 🔍 Collect products
2. 🤖 Analyze with AI
3. 📊 Score opportunities
4. ✉️ Generate outreach
5. 🚀 Send and track

**Time investment:**
- Setup: 15 minutes (one time)
- Daily: 5-10 minutes (automated)
- Review: 20-30 minutes (choosing who to contact)

**Happy hunting! 🎯**
