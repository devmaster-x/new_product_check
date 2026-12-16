# Product Opportunity Radar

A local lead-generation tool for a freelancer or small agency. It collects newly launched products from Product Hunt, Hacker News (Show HN), Indie Hackers and GitHub Trending, asks a local LLM (Ollama) for pain points and growth opportunities, scores each product 0-100 and drafts a cold outreach message per opportunity. Single user, no login, everything runs on one machine.

## Quick start (Windows)

```bat
cd backend && setup.bat        rem venv, dependencies, .env from .env.example
cd ..\frontend && npm install
ollama pull llama3.2:latest    rem the analyzer's default model
cd .. && start-all.bat         rem backend 8000, frontend 3000, opens the browser
```

Put a Product Hunt API token in `backend/.env` (`PRODUCT_HUNT_API_TOKEN`); the other three sources need no key. Details, every setting and troubleshooting: [docs/RUN.md](docs/RUN.md).

## Stack

| Part | Technology |
|---|---|
| Backend | Python 3.9+, FastAPI, SQLAlchemy, SQLite, `requests`, `feedparser` |
| Analyzer | Ollama HTTP API (`/api/generate`, JSON mode), default model `llama3.2:latest` |
| Frontend | Next.js 16 (App Router), React 19, TanStack Query, axios, Tailwind |
| Tests | pytest in `backend/tests/` |

## Documentation

| File | Content |
|---|---|
| [docs/RUN.md](docs/RUN.md) | Setup, configuration, ports, daily workflow, troubleshooting |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Modules, collectors, analyzer, scoring formula, API routes, database schema, extension points |
| [docs/STATUS.md](docs/STATUS.md) | What works, known issues, open decisions |

## Data handling

Collection stores product data and, where the source exposes it, the founder's name and public contact handles. These files are local, excluded from git and must never be published: `data/products.db`, `backend/data/products.db` and `backend/data/exports/product_owner_contacts.csv`. Outreach messages are drafts only; nothing is sent by the application.
