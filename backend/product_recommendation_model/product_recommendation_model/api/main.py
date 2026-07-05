
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import joblib, pandas as pd, numpy as np
from pathlib import Path
import sys
sys.path.append("..")  # so we can import from step6

app = FastAPI(
    title="Sustainable Product Recommendation API",
    description="Predict eco-score and get eco-friendly alternatives",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware, allow_origins=["*"],
    allow_methods=["*"], allow_headers=["*"],
)

MODELS_DIR = Path("../models")
def _load(name):
    p = MODELS_DIR / f"{name}.pkl"
    return joblib.load(p) if p.exists() else None

models = {
    "xgboost":       _load("xgboost"),
    "random_forest": _load("random_forest"),
    "tfidf":         _load("tfidf_vectorizer"),
    "scaler":        _load("scaler"),
    "kmeans":        _load("kmeans_clustering"),
}

try:
    products_df = pd.read_csv("../data/processed/engineered_data.csv")
except Exception:
    products_df = pd.DataFrame()


class ProductInput(BaseModel):
    name: str
    description: Optional[str] = ""
    ingredients: Optional[str] = ""
    certifications: Optional[str] = ""
    price: Optional[float] = 500.0
    rating: Optional[float] = 4.0
    num_reviews: Optional[int] = 100
    brand: Optional[str] = ""

class PredictionResponse(BaseModel):
    eco_label: str
    sustainability_score: float
    confidence: float
    recommendations: List[dict]


@app.get("/")
def root():
    return {"message": "Sustainable Product API v1.0", "status": "running"}

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "models_loaded": {k: v is not None for k, v in models.items()},
        "products_in_db": len(products_df),
    }

@app.post("/predict", response_model=PredictionResponse)
def predict(product: ProductInput):
    from step6_auto_update_scraper import SustainabilityScorer
    scorer = SustainabilityScorer()
    row = pd.Series(product.dict())
    score = scorer.compute_score(row)
    label = scorer.eco_label(score)
    confidence = 0.8
    if models["xgboost"] and models["tfidf"]:
        try:
            text = f"{product.name} {product.description} {product.ingredients}"
            feat = models["tfidf"].transform([text])
            confidence = float(max(models["xgboost"].predict_proba(feat)[0]))
        except Exception:
            pass
    recs = _get_recommendations(score, label, product.name)
    return PredictionResponse(
        eco_label=label, sustainability_score=score,
        confidence=confidence, recommendations=recs
    )

@app.post("/batch_predict")
def batch_predict(products: List[ProductInput]):
    return {"results": [predict(p).dict() for p in products], "count": len(products)}

@app.get("/recommendations/{product_name}")
def get_recommendations(product_name: str, top_n: int = 5):
    if products_df.empty:
        raise HTTPException(404, "Product database not loaded")
    matches = products_df[products_df["name"].str.contains(product_name, case=False, na=False)]
    if matches.empty:
        raise HTTPException(404, f"Product not found: {product_name}")
    row = matches.iloc[0]
    recs = _get_recommendations(
        row.get("sustainability_score", 50),
        row.get("eco_label", "Yellow"),
        product_name, top_n
    )
    return {"product": product_name, "recommendations": recs}

@app.get("/stats")
def get_stats():
    if products_df.empty:
        return {"error": "No data loaded"}
    return {
        "total_products": len(products_df),
        "green":  int((products_df.get("eco_label", "") == "Green").sum()),
        "yellow": int((products_df.get("eco_label", "") == "Yellow").sum()),
        "red":    int((products_df.get("eco_label", "") == "Red").sum()),
        "avg_score": round(products_df.get("sustainability_score", pd.Series([50])).mean(), 2),
        "sources": products_df.get("source", pd.Series()).value_counts().to_dict(),
    }

def _get_recommendations(score, label, name, top_n=5):
    if products_df.empty:
        return []
    green = products_df[products_df.get("eco_label", "") == "Green"].copy()
    green = green[~green["name"].str.contains(name, case=False, na=False)]
    green = green.sort_values("sustainability_score", ascending=False).head(top_n)
    return green[["name", "brand", "sustainability_score", "eco_label", "price"]].to_dict("records")
