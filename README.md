# Table Theory — Restaurant Intelligence Platform

An explainable, machine learning-powered restaurant intelligence
platform combining personalized discovery, predictive analytics,
multi-label classification and geospatial intelligence.

Developed by Sonam Das as part of a Machine Learning internship
project with Cognifyz IT Solutions.

## Project Overview

Table Theory transforms restaurant data into actionable insights
through trained machine learning models, an interactive analytics
workspace and a cinematic React interface.

## Core Features

- Personalized restaurant recommendations
- Restaurant rating prediction
- SHAP-based explainable AI
- Multi-label cuisine classification
- Geographic restaurant hotspot identification
- Interactive maps and city analytics
- Model performance and feature importance dashboard
- Three.js animated frontend
- Responsive Steel Blue user interface

## Dataset

- Original records: 9,551
- Original features: 21
- Rated restaurants: 7,403
- Unrated restaurants: 2,148

Unrated records are excluded from rating regression.
Missing cuisine values are handled during preprocessing.

The original dataset was supplied for the internship.
Verify its redistribution terms before publishing it publicly.

## Machine Learning Approach

### Rating Prediction

Compared baseline regression, Ridge Regression,
Random Forest and Gradient Boosting using cross-validation.

Random Forest was selected and optimized using
RandomizedSearchCV.

| Metric | Evaluation result |
|--------|------------------:|
| MAE | 0.3099 |
| RMSE | 0.3990 |
| R-squared | 0.4852 |

SHAP and permutation feature importance provide
model-level and individual prediction explanations.

### Restaurant Recommendation

Content-based recommendation using cuisine similarity,
location and budget filters, and weighted ratings.

Recommendation scores represent ranking relevance,
not calibrated probabilities.

### Cuisine Classification

Multi-label Logistic Regression with character-level TF-IDF
and restaurant metadata.

| Metric | Evaluation result |
|--------|------------------:|
| Micro F1 | 0.5721 |
| Macro F1 | 0.4945 |
| Precision | 0.5004 |
| Recall | 0.6678 |
| Exact match accuracy | 0.2551 |
| Supported cuisines | 33 |

### Location Intelligence

DBSCAN clustering with geographic coordinates identifies
restaurant concentrations and location-based patterns.

Interactive maps visualize restaurant distribution,
city-level ratings and geographical hotspots.

Evaluation figures above are from the original model
evaluation runs. Current generated reports are available
in the reports directory.

## Technology Stack

| Layer | Technologies |
|-------|--------------|
| Machine Learning | Python, Scikit-learn, NumPy, Pandas |
| Explainable AI | SHAP, Permutation Importance |
| Backend | FastAPI, Uvicorn |
| Frontend | React, Vite, Tailwind CSS |
| Animation | Three.js, Framer Motion |
| Visualization | Recharts, Matplotlib, Seaborn, Plotly |
| Mapping | Leaflet, React Leaflet, OpenStreetMap |

## Project Structure

```
restaurant-intelligence/
├── backend/
│   ├── main.py
│   └── test_api.py
├── data/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── lib/
│       ├── App.jsx
│       └── App.css
├── models/
├── notebooks/
├── reports/
├── requirements.txt
└── README.md
```

## Local Installation

Create and activate a Python virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Place the supplied restaurant dataset at
data/restaurants.csv and run the notebooks in numerical order
to generate the models and analytics reports if required.

Start the backend:

```bash
python -m uvicorn backend.main:app --port 8000
```

In another terminal, start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Frontend: http://localhost:5173

API documentation: http://localhost:8000/docs

## Backend API

| Method | Endpoint |
|--------|----------|
| GET | /api/health |
| GET | /api/options |
| POST | /api/predict-rating |
| POST | /api/explain-rating |
| POST | /api/recommend |
| POST | /api/classify-cuisine |
| GET | /api/analytics |
| GET | /api/analytics/locations |
| GET | /api/metrics |

## Testing

With the backend running:

```bash
python backend/test_api.py
```

Frontend verification:

```bash
cd frontend
npm run lint
npm run build
```

## Limitations

- Predictions depend on the supplied historical dataset.
- Recommendations may not reflect current restaurant availability.
- Classification covers 33 supported cuisine categories.
- Feature importance explains model reliance, not causation.
- Geographic clusters indicate restaurant concentration,
  not consumer demand.
- Online map tiles require internet access.

## Author

Sonam Das

B.Tech — Artificial Intelligence and Machine Learning

Parul University

