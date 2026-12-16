# Running Product Opportunity Radar

## Requirements

- Windows (the scripts are `.bat`; the commands inside work on any OS)
- Python 3.9 or newer
- Node.js 18 or newer with npm
- Ollama (https://ollama.com) with one pulled model
- A Product Hunt API token for the Product Hunt collector (https://api.producthunt.com/v2/oauth/applications, free developer token). Hacker News, Indie Hackers and GitHub Trending need no key.

## Setup once

```bat
cd backend
setup.bat                          rem creates venv, installs requirements.txt, copies .env.example to .env
cd ..\frontend
npm install
ollama pull llama3.2:latest
```

Edit `backend/.env` and set `PRODUCT_HUNT_API_TOKEN`.

## Start

| What | Command | Address |
|---|---|---|
| Everything | `start-all.bat` from the project root | opens http://localhost:3000 after 10 s |
| Backend only | `cd backend && start.bat` (`uvicorn app.main:app --reload`) | http://localhost:8000, Swagger at `/docs` |
| Frontend only | `cd frontend && start.bat` (`npm run dev`) | http://localhost:3000 |
| LLM | `ollama serve` (the installer usually runs it as a service) | http://localhost:11434 |

## Configuration

Backend, read from `backend/.env` by `python-dotenv`:

| Variable | Default | Used by |
|---|---|---|
| `PRODUCT_HUNT_API_TOKEN` | none | Product Hunt collector (Bearer token). Without it `/collect/producthunt` returns the API's error |
| `OLLAMA_URL` | `http://localhost:11434` | analyzer |
| `OLLAMA_MODEL` | `llama3.2:latest` | analyzer; any pulled Ollama model name works, larger models give better text and take longer |

Frontend, read from `frontend/.env.local`:

| Variable | Default | Used by |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | `frontend/lib/api.ts` |

`backend/.env.example` also lists `OPENAI_API_KEY`, `HUNTER_API_KEY`, `APOLLO_API_KEY`, `CRUNCHBASE_API_KEY`, `YC_API_KEY` and `DATABASE_URL` as comments. No code reads them; they are placeholders for possible integrations.

Values fixed in code (change them in the file named): `/collect/all` per-source limits 20/30/20/15 and the thresholds 75 (dashboard) and 70 (opportunities default) in `backend/app/main.py`; the skill keyword table `SKILL_MATCH` and the scoring weights in `backend/app/scoring/lead_scorer.py`; the outreach template in `backend/app/outreach/message_generator.py`.

## Data files

| File | Content |
|---|---|
| `data/products.db` (project root) | the live SQLite database; `backend/app/database/database.py` resolves the path four directories up from itself |
| `backend/data/exports/product_owner_contacts.csv` | rewritten after every collect; served at `GET /exports/contacts.csv` |
| `backend/data/products.db` | an old copy that no code opens; safe to delete |

Reset: stop the backend, delete `data/products.db` at the project root, start the backend; `init_db()` recreates the tables. All three files hold personal data of real people and are excluded by `.gitignore`.

## Daily workflow

1. Start the system (`start-all.bat`) and make sure Ollama runs.
2. Dashboard, "Collect Products": starts a background job (`POST /jobs/collect`) that pulls new products from the four sources and deduplicates by URL; progress shows in the job panel.
3. Dashboard, "Analyze Pending": starts a background job (`POST /jobs/analyze?limit=50`) that sends unanalyzed products to the LLM one by one (about 5-30 s each, depending on the model). The blocking routes `POST /collect/all` and `POST /analyze/pending` still exist for scripts.
4. Opportunities page: filter by minimum score, open the product, "Generate outreach".
5. Outreach page: copy the draft, edit it, send it from your own mail client. The application never sends mail.

Same steps from the command line:

```bat
curl -X POST http://localhost:8000/collect/all
curl -X POST "http://localhost:8000/analyze/pending?limit=50"
curl "http://localhost:8000/opportunities?min_score=70&limit=20"
curl -X POST http://localhost:8000/outreach/generate/1
curl http://localhost:8000/dashboard
```

## Tests

```bat
cd backend
venv\Scripts\python.exe -m pytest tests
```

Frontend: `npm run lint` and `npm run build` (the build runs the TypeScript check). The curl smoke test `backend/test_api.bat` needs a running backend.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `POST /analyze/...` returns 500 "AI analysis failed" | Ollama is not running, or the model is not pulled. `curl http://localhost:11434/api/tags` must list the model named in `OLLAMA_MODEL`; otherwise run `ollama serve` and `ollama pull llama3.2:latest`. |
| Analysis is slow or times out (120 s) | Use a smaller model or a machine with more RAM; `llama3.2` needs about 4 GB. |
| Every analysis shows the scores 60/70/50/80 | The model answered with invalid JSON and the fallback analysis was stored. Pick a model that follows the JSON format and analyze the product again. |
| `/collect/producthunt` returns an error or zero products | Missing or expired `PRODUCT_HUNT_API_TOKEN`; the API also rate-limits. Check the token with a request to `https://api.producthunt.com/v2/api/graphql` carrying `Authorization: Bearer <token>`. |
| Frontend shows "Network Error" | Backend not running, or `NEXT_PUBLIC_API_URL` points elsewhere. Start the backend first; restart `npm run dev` after changing `.env.local`. |
| 422 Unprocessable Content | A path or query parameter has the wrong type (ids are integers). Swagger `/docs` shows the expected shape. |
| "Database is locked" | Two backend processes share the SQLite file. Stop all of them and start one. |
| "Port 8000/3000 already in use" | `netstat -ano | findstr :8000`, then `taskkill /PID <pid> /F`; or start on another port (`uvicorn app.main:app --port 8001`, `npm run dev -- -p 3001`) and update `NEXT_PUBLIC_API_URL`. |
