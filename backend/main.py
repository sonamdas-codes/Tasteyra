from pathlib import Path

import pandas as pd
import numpy as np
import joblib

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Project directories
ROOT = Path(__file__).resolve().parent.parent

DATA_DIR = ROOT / "data"
MODELS_DIR = ROOT / "models"
REPORTS_DIR = ROOT / "reports"

# Initialize API
app = FastAPI(
    title="Restaurant Intelligence API",
    description="Machine Learning-powered Restaurant Intelligence Platform",
    version="1.0.0"
)
# Frontend connection
import os

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained machine learning models
rating_model = joblib.load(
    MODELS_DIR / "rating_model.pkl"
)

recommendation_engine = joblib.load(
    MODELS_DIR / "recommendation_engine.pkl"
)

cuisine_classifier = joblib.load(
    MODELS_DIR / "cuisine_classifier.pkl"
)

# Load datasets
restaurants = pd.read_csv(
    DATA_DIR / "restaurants_recommendation.csv"
)

city_analytics = pd.read_csv(
    REPORTS_DIR / "city_intelligence.csv"
)

hotspots = pd.read_csv(
    REPORTS_DIR / "hotspot_analytics.csv"
)

# Verify recommendation data alignment
if not np.array_equal(
    restaurants["restaurant_id"].to_numpy(),
    recommendation_engine["restaurant_ids"]
):
    raise ValueError("Recommendation dataset alignment error.")

# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Restaurant Intelligence API",
        "status": "Operational"
    }

# Health check endpoint
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "rating_model": "loaded",
        "recommendation_engine": "loaded",
        "cuisine_classifier": "loaded",
        "total_restaurants": len(restaurants),
        "total_cities": int(restaurants["city"].nunique()),
        "total_hotspots": len(hotspots)
    }
from typing import Literal
from pydantic import BaseModel, Field
from fastapi import HTTPException

# Available cuisine categories
cuisine_options = (
    restaurants["cuisines"]
    .str.split(",")
    .explode()
    .str.strip()
)

cuisine_options = sorted(
    cuisine_options[cuisine_options != "Unknown"].unique().tolist()
)

# API dropdown options
@app.get("/api/options")
def get_options():
    return {
        "locations": restaurants[
            ["country_code", "city", "currency"]
        ].drop_duplicates().to_dict(orient="records"),

        "cuisines": cuisine_options,
        "price_ranges": [1, 2, 3, 4]
    }


# Shared input validation
class RestaurantDetails(BaseModel):
    country_code: int = 1
    city: str = "New Delhi"
    currency: str = "Indian Rupees(Rs.)"

    average_cost_for_two: float = Field(
        ge=0, le=1000000000
    )

    price_range: int = Field(ge=1, le=4)

    has_table_booking: Literal["Yes", "No"] = "No"
    has_online_delivery: Literal["Yes", "No"] = "Yes"


def validate_location(data):
    matches = restaurants[
        (restaurants["country_code"] == data.country_code)
        & (restaurants["city"] == data.city)
        & (restaurants["currency"] == data.currency)
    ]

    if matches.empty:
        raise HTTPException(
            status_code=422,
            detail="Select a valid country, city and currency combination."
        )


# Rating prediction request
class RatingRequest(RestaurantDetails):
    cuisines: list[str] = Field(min_length=1, max_length=15)


@app.post("/api/predict-rating")
def predict_rating(data: RatingRequest):

    validate_location(data)

    if any(c not in cuisine_options for c in data.cuisines):
        raise HTTPException(
            status_code=422,
            detail="Invalid cuisine category."
        )

    selected_cuisines = list(dict.fromkeys(data.cuisines))

    input_data = pd.DataFrame([{
        "country_code": str(data.country_code),
        "city": data.city,
        "currency": data.currency,
        "primary_cuisine": selected_cuisines[0],
        "cuisine_count": len(selected_cuisines),
        "log_cost_for_two": np.log1p(
            data.average_cost_for_two
        ),
        "price_range": data.price_range,
        "has_table_booking": data.has_table_booking,
        "has_online_delivery": data.has_online_delivery
    }])

    prediction = float(rating_model.predict(input_data)[0])

    return {
        "predicted_rating": round(prediction, 2),
        "maximum_rating": 5,
        "model": "Optimized Random Forest"
    }


# Cuisine classification request
class CuisineRequest(RestaurantDetails):
    restaurant_name: str = Field(min_length=1, max_length=200)


@app.post("/api/classify-cuisine")
def classify_cuisine(data: CuisineRequest):

    validate_location(data)

    input_data = pd.DataFrame([{
        "restaurant_name": data.restaurant_name,
        "country_code": str(data.country_code),
        "city": data.city,
        "currency": data.currency,
        "price_range": data.price_range,
        "log_cost_for_two": np.log1p(
            data.average_cost_for_two
        ),
        "has_table_booking": data.has_table_booking,
        "has_online_delivery": data.has_online_delivery
    }])

    model = cuisine_classifier["model"]
    encoder = cuisine_classifier["label_encoder"]
    threshold = cuisine_classifier["threshold"]

    scores = model.predict_proba(input_data)[0]

    ranked_cuisines = sorted(
        [
            {
                "cuisine": str(label),
                "model_score": round(float(score), 4)
            }
            for label, score in zip(encoder.classes_, scores)
        ],
        key=lambda item: item["model_score"],
        reverse=True
    )

    return {
        "predicted_cuisines": [
            str(label)
            for label, score in zip(encoder.classes_, scores)
            if score >= threshold
        ],
        "top_scores": ranked_cuisines[:5],
        "threshold": threshold,
        "model": "Multi-Label Logistic Regression"
    }
import json

from sklearn.metrics.pairwise import cosine_similarity
from fastapi import Query

# Convert pandas data into JSON-safe records
def to_records(dataframe):
    return json.loads(
        dataframe.to_json(orient="records")
    )


# Recommendation request
class RecommendationRequest(BaseModel):
    preferred_cuisines: list[str] = Field(
        min_length=1, max_length=15
    )

    country_code: int | None = None
    city: str | None = None

    max_price_range: int = Field(default=4, ge=1, le=4)

    max_cost: float | None = Field(default=None, ge=0)

    currency: str | None = None

    limit: int = Field(default=10, ge=1, le=30)


@app.post("/api/recommend")
def recommend(data: RecommendationRequest):

    encoder = recommendation_engine["encoder"]
    matrix = recommendation_engine["cuisine_matrix"]

    preferences = list({
        c.strip().lower()
        for c in data.preferred_cuisines
    })

    if not set(preferences).issubset(set(encoder.classes_)):
        raise HTTPException(
            status_code=422,
            detail="Unknown cuisine category."
        )

    user_vector = encoder.transform([preferences])

    similarity = cosine_similarity(
        user_vector, matrix
    ).ravel()

    candidates = restaurants.copy()
    candidates["cuisine_similarity"] = similarity

    candidates = candidates[
        (candidates["cuisine_similarity"] > 0)
        & (candidates["price_range"] <= data.max_price_range)
    ]

    if data.country_code is not None:
        candidates = candidates[
            candidates["country_code"] == data.country_code
        ]

    if data.city:
        candidates = candidates[
            candidates["city"].str.lower() == data.city.lower()
        ]

    if data.currency:
        candidates = candidates[
            candidates["currency"] == data.currency
        ]

    if data.max_cost is not None:

        if not data.currency:
            raise HTTPException(
                status_code=422,
                detail="Currency is required for budget filtering."
            )

        candidates = candidates[
            candidates["average_cost_for_two"] <= data.max_cost
        ]

    candidates["recommendation_score"] = (
        0.80 * candidates["cuisine_similarity"]
        + 0.20 * candidates["weighted_rating"] / 5
    )

    results = candidates.sort_values(
        ["recommendation_score", "votes"],
        ascending=False
    ).head(data.limit)

    return {
        "total_matches": len(candidates),
        "recommendations": to_records(results[[
            "restaurant_id",
            "restaurant_name",
            "city",
            "locality",
            "cuisines",
            "average_cost_for_two",
            "currency",
            "aggregate_rating",
            "votes",
            "recommendation_score"
        ]])
    }


# Main analytics dashboard
@app.get("/api/analytics")
def get_analytics():

    return {
        "overview": {
            "restaurants": len(restaurants),
            "cities": int(restaurants["city"].nunique()),
            "countries": int(restaurants["country_code"].nunique()),
            "average_rating": round(
                float(restaurants["aggregate_rating"].mean()), 2
            ),
            "hotspots": len(hotspots)
        },
        "cities": to_records(city_analytics),
        "hotspots": to_records(hotspots)
    }


# Geographic restaurant records
geo_data = pd.read_csv(
    REPORTS_DIR / "restaurant_geo_data.csv"
)


@app.get("/api/analytics/locations")
def get_locations(
    city: str | None = None,
    country_code: int | None = None,
    limit: int = Query(default=10000, ge=1, le=10000)
):

    locations = geo_data

    if country_code is not None:
        locations = locations[
            locations["country_code"] == country_code
        ]

    if city:
        locations = locations[
            locations["city"].str.lower() == city.lower()
        ]

    return {
        "total": len(locations),
        "locations": to_records(locations.head(limit)[[
            "restaurant_name",
            "city",
            "latitude",
            "longitude",
            "aggregate_rating",
            "cluster_id",
            "location_type"
        ]])
    }


# Machine learning performance dashboard
@app.get("/api/metrics")
def get_metrics():

    return {
        "rating_model": json.loads(
            (REPORTS_DIR / "rating_metrics.json").read_text()
        ),

        "cuisine_model": json.loads(
            (REPORTS_DIR / "cuisine_metrics.json").read_text()
        ),

        "feature_importance": to_records(
            pd.read_csv(
                REPORTS_DIR / "rating_feature_importance.csv"
            )
        )
    }
from functools import lru_cache


# Initialize SHAP explainer only when required
@lru_cache(maxsize=1)
def get_rating_explainer():

    import shap

    return shap.TreeExplainer(
        rating_model.named_steps["model"]
    )


@app.post("/api/explain-rating")
def explain_rating(data: RatingRequest):

    # Reuse rating prediction and validation
    result = predict_rating(data)

    selected_cuisines = list(dict.fromkeys(data.cuisines))

    input_data = pd.DataFrame([{
        "country_code": str(data.country_code),
        "city": data.city,
        "currency": data.currency,
        "primary_cuisine": selected_cuisines[0],
        "cuisine_count": len(selected_cuisines),
        "log_cost_for_two": np.log1p(
            data.average_cost_for_two
        ),
        "price_range": data.price_range,
        "has_table_booking": data.has_table_booking,
        "has_online_delivery": data.has_online_delivery
    }])

    preprocessor = rating_model.named_steps["preprocessor"]

    transformed = preprocessor.transform(input_data)

    if hasattr(transformed, "toarray"):
        transformed = transformed.toarray()

    feature_names = preprocessor.get_feature_names_out()

    explainer = get_rating_explainer()
    explanation = explainer(transformed)

    values = explanation.values[0]

    # Group encoded features into original features
    categorical_features = [
        "country_code",
        "city",
        "currency",
        "primary_cuisine",
        "has_table_booking",
        "has_online_delivery"
    ]

    contributions = {}

    for name, value in zip(feature_names, values):

        feature = name.split("__", 1)[-1]

        if name.startswith("cat__"):
            for category in categorical_features:
                if feature.startswith(category + "_"):
                    feature = category
                    break

        contributions[feature] = (
            contributions.get(feature, 0) + float(value)
        )

    feature_contributions = sorted(
        [
            {
                "feature": feature,
                "contribution": round(value, 4),
                "direction": "positive" if value >= 0 else "negative"
            }
            for feature, value in contributions.items()
        ],
        key=lambda item: abs(item["contribution"]),
        reverse=True
    )

    return {
        **result,
        "base_rating": round(
            float(np.asarray(explanation.base_values).ravel()[0]), 4
        ),
        "explanation": feature_contributions
    }