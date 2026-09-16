"""GAIA Inference API — FastAPI backend for the GAIA mobile app."""

import os
import time
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .routers import health, models, predict

app = FastAPI(
    title="GAIA Inference API",
    description="AI diagnosis for crops, pests, soil and livestock.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS — allow mobile app + web ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request timing middleware ──
@app.middleware("http")
async def add_timing(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    response.headers["X-Process-Time"] = f"{(time.time() - start):.3f}"
    return response


# ── Global error handler ──
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"success": False, "error": str(exc)[:200]},
    )


# ── Root ──
@app.get("/")
async def root():
    return {
        "name": "GAIA Inference API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }


# ── Include routers ──
app.include_router(health.router)
app.include_router(models.router)
app.include_router(predict.router)
