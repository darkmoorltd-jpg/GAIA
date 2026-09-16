# GAIA Inference API

FastAPI backend that serves GAIA's agricultural AI models to the mobile app.

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/` | API info |
| GET | `/health` | Health check + loaded models |
| GET | `/docs` | Interactive Swagger docs |
| GET | `/models/crops` | List available crop models |
| GET | `/models/pests` | List pest classes |
| GET | `/models/soil` | List soil types |
| GET | `/models/livestock` | List livestock models |
| POST | `/predict/crop` | Diagnose crop disease |
| POST | `/predict/pest` | Identify pest |
| POST | `/predict/soil` | Classify soil |
| POST | `/predict/livestock` | Diagnose livestock |

## Deploy to Render (free)

1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repo `darkmoorltd-jpg/GAIA`
3. Root Directory: `backend`
4. Build: `pip install -r requirements.txt`
5. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add env var `SUPABASE_JWT_SECRET` (from Supabase → Settings → API)
7. Deploy → wait 3–5 min for first build

## Test

```bash
curl https://gaia-inference.onrender.com/health
```

## Architecture

- **Lazy model loading** — only loads when first requested
- **LRU cache** — keeps up to 4 models in memory (512 MB limit)
- **Models** — downloaded from GitHub Releases on first inference
- **Auth** — Supabase JWT in `Authorization: Bearer <token>`

---

Built by **Owei Prosper** · Darkmoor Ltd
