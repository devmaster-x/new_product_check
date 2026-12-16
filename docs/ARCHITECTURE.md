# Architecture

Two processes: a FastAPI backend (port 8000) that owns the SQLite database and talks to the sources and to Ollama, and a Next.js frontend (port 3000) that only calls the backend's JSON API.

```
sources (Product Hunt API, HN Firebase API, Indie Hackers RSS, GitHub Trending RSS)
   -> collectors -> products, founders tables -> contacts CSV export
   -> analyzer (Ollama) -> opportunities table (scores, pain points, angle)
   -> scorer (rule based, alternative to the analyzer)
   -> message generator -> outreach table (drafts)
frontend pages: dashboard, products, opportunities, outreach, settings
```

## Backend modules (`backend/app/`)

| File | Role |
|---|---|
| `main.py` | FastAPI app, CORS, response models, all routes, module singletons |
| `database/database.py` | engine, `SessionLocal`, `get_db()`, `init_db()` (`create_all` at startup) |
| `jobs.py` | `JobRegistry`: in-memory background jobs (`queued`, `running`, `done`, `failed`, progress, errors), last 50 kept, lost on restart |
| `database/models.py` | `Product`, `Founder`, `Opportunity`, `Outreach` |
| `collectors/_common.py` | `save_founder()`: one founder per product, never overwritten |
| `collectors/_export.py` | writes `backend/data/exports/product_owner_contacts.csv` after every collect |
| `collectors/product_hunt.py`, `hacker_news.py`, `indie_hackers.py`, `github_trending.py` | one class per source with `fetch`, `parse`, `save_products`, `collect` |
| `analyzers/ai_analyzer.py` | Ollama prompt, JSON parsing, fallback analysis, `save_analysis` |
| `scoring/lead_scorer.py` | rule-based sub-scores, `SKILL_MATCH` table, `WEIGHTS`, `calculate_total_score` |
| `outreach/message_generator.py` | template message, saves a `draft` |
| `outreach/contact_finder.py` | placeholder: creates a founder "<product> Team"; the lookups return `None` |

## Collectors

| Collector | Source | Founder data stored |
|---|---|---|
| Product Hunt | GraphQL `api.producthunt.com/v2/api/graphql`, `posts(order: VOTES)`, Bearer token | first maker's name |
| Hacker News | Firebase `showstories.json`, then one `item` and one `user` request per story | username; email and GitHub, Twitter, LinkedIn links parsed from the public "about" text |
| Indie Hackers | RSS `indiehackers.com/rss.xml` | none |
| GitHub Trending | RSS `github.com/trending.rss` | none |

Products are deduplicated by `Product.url`. The category comes from keywords in the title.

## Analyzer

`POST {OLLAMA_URL}/api/generate` with `format: json`, 120 s timeout. The prompt carries name, URL, category, tagline, description, upvotes and comment count and asks for `pain_points`, `growth_opportunities`, `recommended_services` (up to three strings each), `outreach_angle` (one sentence) and four 0-100 scores. Connection, timeout and HTTP errors raise and become a 500; an answer that is not valid JSON is replaced by a fixed fallback analysis (scores 60/70/50/80) stored with `"is_fallback": true` inside `ai_analysis`; the API exposes it as `is_fallback` on every opportunity.

## Scoring

`total = freshness * 0.20 + stack_match * 0.25 + pain * 0.30 + growth_stage * 0.25`

The weights live in `LeadScorer.WEIGHTS`; the analyzer applies the same dictionary to the model's scores. The rule-based path (`POST /score/{id}`) computes:

| Sub-score | Rule |
|---|---|
| freshness | 100 / 80 / 60 / 40 / 20 for a launch at most 7 / 30 / 90 / 180 / more days ago; 50 without a launch date |
| stack match | sum of the `SKILL_MATCH` points of every skill that appears as a whole word in name, tagline, description and category, capped at 100 (so `ai` no longer matches inside `maintain`) |
| pain | +30 for more than 50 upvotes or +20 for more than 20; +40 for more than 10 comments or +25 for more than 5; +10 when the text mentions an early-stage phrase such as "beta"; capped at 100 |
| growth stage | 50, +30 for 20 < upvotes < 500 or +20 for at most 20; +20 for a launch 7-365 days ago or +10 for a newer one; capped at 100 |

## Outreach

`message_generator.py` fills a fixed template with the founder's first name (or "there"), the first pain point, the outreach angle and the first recommended service, signed `[Your Name]`. Status is always `draft`; the application sends nothing.

## API routes (`backend/app/main.py`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | service name and version |
| POST | `/collect/producthunt`, `/collect/hackernews`, `/collect/indiehackers`, `/collect/github` | collect from one source (`first` query for Product Hunt, `limit` for the others) |
| POST | `/collect/all` | collect from all four with fixed limits, blocking |
| POST | `/jobs/collect`, `/jobs/analyze` | the same work as `/collect/all` and `/analyze/pending` (`limit`) as a background job; returns 202 with the job |
| GET | `/jobs`, `/jobs/{job_id}` | recent jobs (`limit`) and one job with `total`, `done`, `errors`, `result` |
| GET | `/exports/contacts.csv` | the contacts export |
| GET | `/products`, `/products/{product_id}` | list (filters `source`, `analyzed`, `min_score`, `limit`) and the bare product |
| GET | `/products/{product_id}/detail` | the product with its founder (plus a Hacker News profile link), latest opportunity and outreach draft, for the detail page |
| POST | `/analyze/{product_id}`, `/analyze/pending` | LLM analysis of one product or of unanalyzed ones (`limit`) |
| POST | `/score/{product_id}` | rule-based scoring without the LLM |
| GET | `/opportunities`, `/opportunities/{opportunity_id}` | list (`min_score`, `limit`, `sort_by`) and detail |
| POST | `/outreach/generate/{opportunity_id}` | draft a message |
| GET | `/outreach` | list drafts (`status`, `limit`) |
| POST | `/contacts/find/{product_id}` | placeholder founder lookup |
| GET | `/dashboard` | counts and top opportunities |

Swagger UI at `/docs`.

## Database (SQLite, `data/products.db` at the project root)

| Table | Key columns |
|---|---|
| `products` | `name`, `url` (dedup key), `tagline`, `description`, `category`, `tech_stack`, `launch_date`, `source`, `source_url`, `upvotes`, `comments_count`, `score`, `analyzed` |
| `founders` | `product_id` (unique FK), `name`, `email`, `linkedin_url`, `twitter_url`, `github_url`, `company_name` |
| `opportunities` | `product_id` (FK), `score`, four sub-scores, `pain_points`, `growth_opportunities`, `recommended_services` (JSON text), `outreach_angle`, `ai_analysis` |
| `outreach` | `opportunity_id` (unique FK), `subject`, `message`, `status`, timestamps |

Tables are created by `init_db()` at startup; there are no migrations. A schema change means deleting the database file.

## Frontend (`frontend/`)

Next.js App Router with TanStack Query and an axios client in `lib/api.ts` (`NEXT_PUBLIC_API_URL`).

| Page | Content |
|---|---|
| `app/page.tsx` | dashboard: counts, Collect and Analyze buttons that start background jobs, job panel with progress (`components/JobsPanel.tsx`, polls every 2 s while a job runs) |
| `app/products/page.tsx` | product table with source, analyzed and minimum-score filters, per-row Analyze |
| `app/products/[id]/page.tsx` | product detail: scores, pain points, founder links, outreach draft with Copy; Analyze and Generate outreach when missing; marks fallback analyses |
| `app/opportunities/page.tsx` | opportunities with minimum score and sort, Generate outreach |
| `app/outreach/page.tsx` | drafts with status filter, copy buttons, founder links |
| `app/settings/page.tsx` | read-only view of the API URL and the sources |

Shared pieces: `components/Navigation.tsx` (the `navigation` array), `lib/utils.ts` (`formatSource`, `getSourceBadgeColor`, score colours).

## Extension points

- New source: add `backend/app/collectors/<source>.py` with the four methods (copy `indie_hackers.py`; call `_common.save_founder` when the source exposes a founder), export it in `collectors/__init__.py`, instantiate it and add a route and an entry in the `/collect/all` list in `main.py`, then add the source to `frontend/lib/api.ts`, `frontend/lib/utils.ts`, the select in `frontend/app/products/page.tsx` and the card in `frontend/app/settings/page.tsx`.
- Scoring: weights in `LeadScorer.WEIGHTS`, skills in `SKILL_MATCH`, rules in the `calculate_*` methods of `backend/app/scoring/lead_scorer.py`. Tests in `backend/tests/test_lead_scorer.py`; route tests use an in-memory SQLite through `TestClient` (`backend/tests/test_product_detail.py`).
- New route and page: response model and route in `main.py`, type and function in `frontend/lib/api.ts`, page under `frontend/app/<name>/page.tsx`, link in `components/Navigation.tsx`.
- Analyzer prompt or model: `backend/app/analyzers/ai_analyzer.py`; the model name comes from `OLLAMA_MODEL`.
