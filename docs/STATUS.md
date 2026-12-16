# Status

Updated 2026-11-30.

## What works

- Backend: four collectors, Ollama analysis, rule-based scoring, outreach drafts, contacts export, dashboard, product detail, background jobs with progress; 23 routes documented in [ARCHITECTURE.md](ARCHITECTURE.md). Fallback analyses carry `is_fallback`.
- Frontend: dashboard, products, product detail, opportunities, outreach and settings pages against the live API; lint, type check and production build clean.
- Tests in `backend/tests/`: scorer rules, fallback flag, product detail route, job registry and routes (20 tests).
- Steps are logged with the standard `logging` module (collect, analyze, score, fallback).

## Known issues

| Issue | Where | Effect |
|---|---|---|
| CORS allows every origin with credentials | `main.py` | fine on one machine, wrong for hosting |
| No authentication | whole API | the contacts export is downloadable by anyone who reaches port 8000 |
| Hacker News collector makes two extra requests per story | `collectors/hacker_news.py` | slow collects, risk of rate limits |
| Jobs live in memory | `jobs.py` | a restart forgets running and finished jobs; one process only |
| `tech_stack` is never written | collectors | column stays empty |
| Stale database copy | `backend/data/products.db` | confuses resets; no code opens it |
| `contact_finder.py` is a placeholder | `outreach/contact_finder.py` | `/contacts/find` creates a "<product> Team" founder |
| No `LICENSE` file | repository | the licence of the project is not declared |

## Data protection

The database and the CSV export contain names, e-mail addresses and social handles of real founders scraped from Hacker News profiles and Product Hunt makers. There is no retention rule, no deletion endpoint and no record of consent. Until these exist the tool is for local, personal use only, and the data files stay out of git and off any server. Outreach is manual by design: the application drafts, a person sends.

## Open decisions

1. Retention and deletion rule for scraped contact data.
2. Whether the source terms (Product Hunt API, Hacker News) allow storing maker data and using it for outreach.
3. Outreach stays manual, or sending is wanted (then: legal basis, unsubscribe, sending log).
4. Build the product detail page or drop the link.
5. Stay a local single-user tool, or host it (then: auth, CORS, rate limits, background jobs for collect and analyze).
6. Public repository: add a licence first.

## Next steps

1. Delete the stale database copy and move the export next to the live database.
