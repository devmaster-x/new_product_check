# 🔑 API Keys & Services Setup Guide

Complete guide to all API keys and services needed for the Product Opportunity Radar.

---

## 🎯 Summary

| Service | Status | Cost | Purpose | Priority |
|---------|--------|------|---------|----------|
| **Product Hunt** | Required | FREE | Product launches | ⭐ CRITICAL |
| **Ollama** | Recommended | FREE | AI analysis | ⭐ CRITICAL |
| OpenAI | Alternative | Paid | AI analysis (cloud) | Optional |
| Hunter.io | Future | Paid | Email finding | Low |
| Apollo.io | Future | Paid | Contact enrichment | Low |
| Crunchbase | Future | Paid | Funding data | Low |

---

## ⭐ CRITICAL: Product Hunt API

### What It Does
Fetches newly launched products from Product Hunt with:
- Product details (name, description, tagline)
- Maker/founder information
- Upvotes and comments
- Launch date and category
- Website and logo

### Cost
**100% FREE** with limits:
- 500 requests per hour
- 1000 requests per day
- Plenty for your use case!

### How to Get It

**Step 1: Create Product Hunt Account**
- Go to https://www.producthunt.com
- Sign up or log in

**Step 2: Create API Application**
1. Visit https://api.producthunt.com/v2/oauth/applications
2. Click "Create an application"
3. Fill in details:
   - **Name**: Product Opportunity Radar
   - **Redirect URI**: http://localhost:8000
   - **Description**: Automated product discovery tool
4. Click "Create"

**Step 3: Get Your Token**
1. After creating, you'll see your application
2. Copy the **API Token** (long string of characters)
3. Keep it secure!

**Step 4: Add to Your .env**
Open `backend/.env` and add:
```env
PRODUCT_HUNT_API_TOKEN=your_actual_token_here
```

### Testing It Works
```bash
curl -X POST "http://localhost:8000/collect/producthunt?first=5"
```

Should return:
```json
{
  "collected": 5,
  "source": "product_hunt"
}
```

### Documentation
- API Docs: https://api.producthunt.com/v2/docs
- GraphQL Explorer: https://api.producthunt.com/v2/api/graphql

---

## ⭐ CRITICAL: Ollama (AI Analysis)

### What It Does
Runs AI models locally on your computer to:
- Analyze product descriptions
- Identify pain points
- Detect opportunities
- Generate outreach angles
- Score stack match

### Cost
**100% FREE** forever!
- Runs on your computer
- No API calls
- No limits
- No tracking

### Why Ollama vs OpenAI?
| Feature | Ollama | OpenAI |
|---------|--------|--------|
| Cost | FREE | ~$0.01 per analysis |
| Privacy | 100% local | Sends to cloud |
| Speed | Fast (local) | Fast (API) |
| Setup | Install once | Need API key |
| Monthly | $0 | ~$20-50 |

**Recommendation**: Start with Ollama. Switch to OpenAI only if you need cloud.

### How to Install

**Step 1: Download**
- Go to https://ollama.com
- Click "Download"
- Choose Windows version
- Run installer

**Step 2: Download AI Model**
Open Command Prompt:
```bash
ollama pull llama3.2:latest
```

This downloads the AI model (~2GB). Takes 5-10 minutes.

**Alternative models:**
```bash
# Smaller, faster (good for testing)
ollama pull llama3.2:1b

# Larger, better quality
ollama pull llama3.2:3b

# Best quality (needs more RAM)
ollama pull llama3.2:8b
```

**Step 3: Start Ollama Server**
```bash
ollama serve
```

Keep this running while using the system!

**Step 4: Configure in .env**
```env
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:latest
```

### Testing It Works
```bash
# Test Ollama directly
curl http://localhost:11434/api/tags

# Test through your API
curl -X POST "http://localhost:8000/analyze/1"
```

### System Requirements
- **RAM**: 8GB recommended (4GB minimum)
- **Disk**: 2-4GB for model
- **CPU**: Any modern processor

### Documentation
- Website: https://ollama.com
- Models: https://ollama.com/library
- GitHub: https://github.com/ollama/ollama

---

## 🔄 ALTERNATIVE: OpenAI API

### When to Use
- You don't want to install Ollama
- You need cloud processing
- You want slightly better quality
- You're okay with costs

### Cost
**Paid** (Pay-as-you-go):
- GPT-4o-mini: ~$0.01 per analysis
- GPT-4: ~$0.05 per analysis
- Estimated monthly: $20-100 depending on volume

### How to Get It

**Step 1: Create OpenAI Account**
- Go to https://platform.openai.com
- Sign up with email

**Step 2: Add Payment Method**
- Go to https://platform.openai.com/settings/organization/billing
- Add credit card
- Set spending limits (recommended: $50/month)

**Step 3: Create API Key**
1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Name it: "Product Opportunity Radar"
4. Copy the key (starts with `sk-...`)
5. **Save it immediately** - you won't see it again!

**Step 4: Add to .env**
```env
OPENAI_API_KEY=sk-your_actual_key_here
```

**Step 5: Modify Code**
You need to update `backend/app/analyzers/ai_analyzer.py` to use OpenAI instead of Ollama.

Replace the `analyze` method:
```python
async def analyze(self, product: Product) -> Optional[Dict[str, Any]]:
    from openai import AsyncOpenAI
    
    client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    prompt = self.build_prompt(product)
    
    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a business analyst. Respond only with valid JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        print(f"OpenAI analysis failed: {e}")
        return None
```

### Documentation
- API Docs: https://platform.openai.com/docs
- Pricing: https://openai.com/pricing

---

## 📧 OPTIONAL: Hunter.io (Email Finding)

### What It Does
Finds email addresses for founders:
- Domain search
- Email verification
- Contact finder
- Email patterns

### Cost
**Freemium:**
- Free: 25 searches/month
- Starter: $49/month - 500 searches
- Growth: $99/month - 2,500 searches

### When You Need It
- Phase 2: When you want to automate contact finding
- When you have high-score opportunities
- When you want to scale outreach

### How to Get It

**Step 1: Sign Up**
- Go to https://hunter.io
- Create account

**Step 2: Get API Key**
1. Go to https://hunter.io/api-keys
2. Copy your API key

**Step 3: Add to .env**
```env
HUNTER_API_KEY=your_hunter_key_here
```

**Step 4: Update contact_finder.py** (future enhancement)

### Documentation
- API Docs: https://hunter.io/api-documentation

---

## 🔍 OPTIONAL: Apollo.io (Contact Enrichment)

### What It Does
- Contact database
- Company information
- Technology detection
- Contact enrichment

### Cost
**Freemium:**
- Free: 10 credits/month
- Basic: $49/month - 1,200 credits
- Professional: $99/month - 12,000 credits

### When You Need It
- Phase 2: Advanced contact finding
- When Hunter.io isn't enough
- For company details

### How to Get It

**Step 1: Sign Up**
- Go to https://www.apollo.io
- Create account

**Step 2: Get API Key**
1. Go to Settings → API
2. Generate API key

**Step 3: Add to .env**
```env
APOLLO_API_KEY=your_apollo_key_here
```

### Documentation
- API Docs: https://apolloio.github.io/apollo-api-docs/

---

## 💰 OPTIONAL: Crunchbase (Funding Data)

### What It Does
- Company funding rounds
- Investor information
- Company metadata
- Growth signals

### Cost
**Expensive:**
- Basic: $29/month - Limited access
- Pro: $99/month - Full access
- Enterprise: Custom pricing

### When You Need It
- Phase 3: Advanced filtering
- When targeting funded startups
- For funding signals

### How to Get It

**Step 1: Sign Up**
- Go to https://data.crunchbase.com
- Choose plan

**Step 2: Get API Key**
1. Dashboard → API Access
2. Copy your key

**Step 3: Add to .env**
```env
CRUNCHBASE_API_KEY=your_crunchbase_key_here
```

### Documentation
- API Docs: https://data.crunchbase.com/docs

---

## 🆓 Already Working (No Keys Needed!)

These sources work immediately without any API keys:

### ✅ Hacker News
- **Source**: Firebase API (public)
- **Data**: Show HN posts
- **Endpoint**: `/collect/hackernews`
- **No setup needed!**

### ✅ Indie Hackers
- **Source**: RSS feed (public)
- **Data**: Recent posts
- **Endpoint**: `/collect/indiehackers`
- **No setup needed!**

### ✅ GitHub Trending
- **Source**: RSS feed (public)
- **Data**: Trending repos
- **Endpoint**: `/collect/github`
- **No setup needed!**

---

## 🎯 Recommended Setup Path

### Phase 1: MVP (Today)
**Goal**: Get it working with free sources

**Required:**
1. ✅ Product Hunt API (FREE) - 30 minutes
2. ✅ Ollama (FREE) - 30 minutes

**Cost**: $0/month
**Time**: 1 hour
**Result**: Fully working system!

### Phase 2: Automation (Week 2-3)
**Goal**: Scale up collection and outreach

**Add:**
3. Hunter.io (Starter $49/month) - For email finding

**Cost**: $49/month
**Result**: Automated contact finding

### Phase 3: Advanced (Month 2+)
**Goal**: Professional-grade system

**Add:**
4. Apollo.io (Basic $49/month) - For enrichment
5. Crunchbase (Basic $29/month) - For funding data

**Cost**: $127/month
**Result**: Full automation with enrichment

### Phase 4: Scale (Month 3+)
**Goal**: High volume

**Consider:**
- Upgrade Hunter.io to Growth ($99)
- Upgrade Apollo.io to Professional ($99)
- Keep Crunchbase Basic ($29)

**Cost**: $227/month
**Result**: 2,500+ contacts/month

---

## 📊 Cost Comparison

| Phase | Monthly Cost | Contacts/Month | Per Contact |
|-------|--------------|----------------|-------------|
| Phase 1 (MVP) | $0 | 100-200 | $0.00 |
| Phase 2 (Automation) | $49 | 500 | $0.10 |
| Phase 3 (Advanced) | $127 | 1,200 | $0.11 |
| Phase 4 (Scale) | $227 | 2,500 | $0.09 |

**Break-even analysis:**
- If 1% respond = 5-25 responses/month
- If 10% convert = 0.5-2.5 clients/month
- If 1 client = $500-5,000 value
- **ROI**: 200-1000%+

---

## ✅ Your Immediate Action Items

### Must Do Now:
1. ✅ Get Product Hunt API token (30 min)
2. ✅ Install Ollama (30 min)
3. ✅ Add both to `.env`
4. ✅ Test the system

### Can Wait:
- ❌ Hunter.io (wait until you need emails)
- ❌ Apollo.io (wait until Phase 2)
- ❌ Crunchbase (wait until Phase 3)
- ❌ OpenAI (Ollama is fine)

---

## 🆘 Getting Help

### Product Hunt Issues
- Support: https://www.producthunt.com/support
- Community: https://www.producthunt.com/discussions

### Ollama Issues
- GitHub: https://github.com/ollama/ollama/issues
- Discord: https://discord.gg/ollama

### OpenAI Issues
- Support: https://help.openai.com
- Community: https://community.openai.com

---

## 🔒 Security Best Practices

1. **Never commit .env file**
   - Already in .gitignore
   - Keep API keys secret

2. **Rotate keys regularly**
   - Every 90 days
   - If leaked, immediately

3. **Set spending limits**
   - OpenAI: Set monthly limit
   - Hunter/Apollo: Set alerts

4. **Use environment variables**
   - Never hardcode keys
   - Use .env file

5. **Backup .env file**
   - Keep secure copy
   - Don't lose keys!

---

## ✨ Ready to Go!

**Minimum to start:**
1. Product Hunt API token ✅
2. Ollama installed ✅

**Total cost:** $0/month
**Setup time:** 1 hour
**Result:** Fully working system!

**Everything else is optional and can wait!**

Start simple, scale later. 🚀
