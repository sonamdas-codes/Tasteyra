<div align="center">

# T A S T E Y R A

### Restaurant Intelligence, Reimagined.

**An end-to-end machine learning platform for intelligent discovery, explainable predictions and geospatial analytics.**

![Python](https://img.shields.io/badge/Python-111827?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-111827?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-111827?style=for-the-badge&logo=fastapi&logoColor=009688)
![Scikit-learn](https://img.shields.io/badge/Scikit--learn-111827?style=for-the-badge&logo=scikitlearn&logoColor=F7931E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-111827?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)

[![Live Demo](https://img.shields.io/badge/Explore_Live_Product-C6A76D?style=for-the-badge&logo=vercel&logoColor=black)](https://tasteyra.vercel.app)
[![API Documentation](https://img.shields.io/badge/API_Documentation-18181B?style=for-the-badge&logo=swagger&logoColor=white)](https://tasteyra-api.onrender.com/docs)

![Status](https://img.shields.io/badge/Deployment-Live-15803D?style=flat-square)
![Tests](https://img.shields.io/badge/API_Tests-10%2F10_Passed-15803D?style=flat-square)
![Architecture](https://img.shields.io/badge/Architecture-Full_Stack-334155?style=flat-square)

---

**9,551 Restaurant Records · 33 Cuisine Categories · 4 ML Workstreams · 10 Passing API Tests**

</div>


## Product Showcase

<div align="center">

<img src="docs/screenshots/homepage.png" width="100%" alt="Tasteyra Homepage">

**Tasteyra — A New Era of Taste**

</div>

<table>
<tr>
<td width="50%" align="center">
<img src="docs/screenshots/discovery.png" width="100%">
<b>Personalized Discovery</b>
</td>
<td width="50%" align="center">
<img src="docs/screenshots/rating-prediction.png" width="100%">
<b>Predictive Intelligence</b>
</td>
</tr>
<tr>
<td width="50%" align="center">
<img src="docs/screenshots/cuisine-classification.png" width="100%">
<b>Cuisine Intelligence</b>
</td>
<td width="50%" align="center">
<img src="docs/screenshots/location-analytics.png" width="100%">
<b>Geospatial Intelligence</b>
</td>
</tr>
</table>

---

## 01 — Product Overview

Tasteyra bridges the gap between raw restaurant data and actionable intelligence.

Built as a full-stack machine learning application, it integrates predictive modeling, personalized recommendations, explainable AI and geographic intelligence into a unified, interactive product experience.

Rather than limiting machine learning to standalone notebooks, Tasteyra connects trained models to REST APIs and a responsive, independently deployed web application.

## 02 — Engineering Highlights

| Capability | Implementation |
|---|---|
| End-to-End ML | Data preprocessing, feature engineering, model training, evaluation and inference |
| Predictive Intelligence | Optimized Random Forest regression with hyperparameter tuning |
| Recommendation System | Content-based ranking with contextual preference filtering |
| Explainable AI | SHAP-based explanations and permutation feature importance |
| Multi-label Classification | Logistic Regression with character-level TF-IDF |
| Geospatial Analytics | DBSCAN clustering and interactive geographic visualization |
| Backend Engineering | FastAPI REST endpoints and input validation |
| Frontend Engineering | Component-driven React architecture and animated interfaces |
| Quality Assurance | Automated API testing and production build verification |
| Cloud Deployment | Independently hosted frontend and backend services |

## 03 — Product Experience

Tasteyra delivers a responsive, dark luxury interface designed around intelligent restaurant exploration.

### Intelligent Discovery

Discover restaurants based on cuisine preferences, location, budget and rating relevance.

### Predictive Rating Engine

Estimate restaurant ratings using a trained regression model and structured restaurant attributes.

### Explainable Predictions

Explore the features influencing individual predictions through explainable machine learning.

### Cuisine Intelligence

Identify multiple cuisine categories using text-derived features and restaurant metadata.

### Geographic Intelligence

Explore city-level insights, restaurant distribution and geographic hotspots through interactive maps.

### Model Analytics

Inspect evaluation metrics, feature importance and model performance through a dedicated analytics workspace.

## 04 — System Architecture

```mermaid
flowchart TD
    A[Restaurant Dataset] --> B[Preprocessing and Feature Engineering]
    B --> C[ML Training and Evaluation]
    C --> D[Rating Prediction]
    C --> E[Recommendation Engine]
    C --> F[Cuisine Classification]
    C --> G[Geospatial Clustering]
    D --> H[Serialized Models and Analytics Reports]
    E --> H
    F --> H
    G --> H
    H --> I[FastAPI REST API]
    I <--> J[React Application]
    J --> K[Interactive Product Experience]
```

The architecture separates offline model development from online inference, allowing the application to consume trained models and generated analytics through a dedicated backend service.

## 05 — Machine Learning & Evaluation

### Dataset Profile

| Dataset Attribute | Value |
|---|---:|
| Original restaurant records | 9,551 |
| Original features | 21 |
| Rated restaurants | 7,403 |
| Unrated restaurants | 2,148 |
| Supported cuisine categories | 33 |

Unrated records are excluded from rating regression. Missing cuisine values are handled during preprocessing.

### Rating Prediction

**Selected model:** Random Forest Regressor

Baseline regression, Ridge Regression, Random Forest and Gradient Boosting were compared using cross-validation.

Random Forest was selected and optimized using RandomizedSearchCV.

| Metric | Evaluation Result |
|---|---:|
| MAE | 0.3099 |
| RMSE | 0.3990 |
| R² Score | 0.4852 |

SHAP and permutation feature importance provide insights into model behavior and individual predictions.

### Recommendation Intelligence

The content-based recommendation engine combines:

- Cuisine similarity
- Geographic preferences
- Budget constraints
- Weighted restaurant ratings

Recommendation scores represent ranking relevance rather than calibrated probabilities.

### Multi-label Cuisine Classification

**Selected approach:** Multi-label Logistic Regression with character-level TF-IDF and restaurant metadata.

| Metric | Evaluation Result |
|---|---:|
| Micro F1 | 0.5721 |
| Macro F1 | 0.4945 |
| Precision | 0.5004 |
| Recall | 0.6678 |
| Exact Match Accuracy | 0.2551 |
| Supported Categories | 33 |

### Geospatial Intelligence

DBSCAN clustering identifies geographic concentrations of restaurants and location-based patterns.

Interactive maps support the exploration of restaurant distribution, city-level ratings and geographic hotspots.

> Evaluation results are from the original model evaluation runs. Generated reports are available in the `reports/` directory.

## 06 — Technology Ecosystem

| Domain | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Machine Learning | Scikit-learn, NumPy, Pandas |
| Explainable AI | SHAP, Permutation Importance |
| Backend | FastAPI, Uvicorn |
| Frontend | React, Vite, Tailwind CSS |
| Motion & Interaction | Three.js, Framer Motion |
| Data Visualization | Recharts, Matplotlib, Seaborn, Plotly |
| Geospatial Visualization | Leaflet, React Leaflet, OpenStreetMap |
| Testing | Pytest |
| Version Control | Git, GitHub |
| Cloud Deployment | Vercel, Render |

## 07 — Repository Architecture

```text
Tasteyra/
│
├── backend/
│   ├── main.py
│   └── test_api.py
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── lib/
│       ├── App.jsx
│       └── App.css
│
├── notebooks/
│   ├── 01_data_preprocessing.ipynb
│   ├── 02_rating_prediction.ipynb
│   ├── 03_restaurant_recommendation.ipynb
│   ├── 04_cuisine_classification.ipynb
│   └── 05_location_analytics.ipynb
│
├── models/
├── data/
├── reports/
├── requirements.txt
├── .gitignore
└── README.md
```

## 08 — API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API entry point |
| GET | `/api/health` | Service health |
| GET | `/api/options` | Available input options |
| POST | `/api/predict-rating` | Predict restaurant ratings |
| POST | `/api/explain-rating` | Explain individual predictions |
| POST | `/api/recommend` | Generate recommendations |
| POST | `/api/classify-cuisine` | Classify cuisine categories |
| GET | `/api/analytics` | Restaurant analytics |
| GET | `/api/analytics/locations` | Geographic intelligence |
| GET | `/api/metrics` | Model evaluation metrics |

**Interactive API documentation:** [Explore Swagger UI](https://tasteyra-api.onrender.com/docs)

## 09 — Testing & Reliability

![Tests](https://img.shields.io/badge/Automated_API_Tests-10%2F10_Passed-15803D?style=for-the-badge)
![Build](https://img.shields.io/badge/Frontend_Build-Verified-15803D?style=for-the-badge)

The backend was verified through an automated API test suite covering:

- Service health and input options
- Rating prediction and explainability
- Restaurant recommendation
- Cuisine classification
- Restaurant and geographic analytics
- Model metrics
- Invalid input validation

The frontend production build was successfully verified.

### Run API Tests

```bash
python -m pip install pytest
python -m pytest backend/test_api.py -v
```

### Verify Frontend Build

```bash
cd frontend
npm run build
```

## 10 — Local Development

### Clone the Repository

```bash
git clone https://github.com/sonamdas-codes/Tasteyra.git
cd Tasteyra
```

Repository access is required while the repository is private.

### Configure Backend Environment

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

If model regeneration is required, place the supplied restaurant dataset at `data/restaurants.csv` and execute the notebooks in numerical order.

### Start Backend

```bash
python -m uvicorn backend.main:app --port 8000
```

### Start Frontend

In a separate terminal:

```bash
cd frontend
npm ci
npm run dev
```

Configure `VITE_API_URL` to point to the backend URL if required.

| Service | Local Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |

## 11 — Cloud Deployment

| Service | Infrastructure | Access |
|---|---|---|
| Web Application | Vercel | [Launch Tasteyra](https://tasteyra.vercel.app) |
| Backend API | Render | [API Service](https://tasteyra-api.onrender.com) |
| API Explorer | Swagger UI | [Documentation](https://tasteyra-api.onrender.com/docs) |

The frontend and backend are independently deployed and communicate through REST APIs.

The backend uses Render's free hosting tier. Initial requests may experience a cold-start delay after inactivity.

## 12 — Responsible ML & Limitations

- Predictions reflect patterns in the supplied historical dataset.
- Recommendations do not guarantee current restaurant availability.
- Classification is limited to 33 supported cuisine categories.
- Explainability indicates model reliance, not causation.
- Geographic clusters represent restaurant concentration rather than consumer demand.
- Online map tiles require internet connectivity.

The original dataset was supplied for the internship. Verify its redistribution terms before publishing it publicly.

## 13 — Future Development

Potential extensions include:

- Semantic restaurant search using text embeddings
- Hybrid recommendation architecture
- Model experiment tracking and versioning
- Automated CI/CD workflows
- Model drift monitoring
- Scalable inference and caching

These are planned extensions, not currently implemented features.

---

<div align="center">

## Designed & Developed by Sonam Das

**Artificial Intelligence & Machine Learning**

B.Tech · Parul University

Developed as part of a Machine Learning internship project with Cognifyz IT Solutions.

[![GitHub](https://img.shields.io/badge/GitHub-Sonam_Das-18181B?style=for-the-badge&logo=github)](https://github.com/sonamdas-codes)
[![Portfolio Project](https://img.shields.io/badge/Explore-Tasteyra-C6A76D?style=for-the-badge&logo=vercel&logoColor=black)](https://tasteyra.vercel.app)

---

**TASTEYRA**

*Intelligent Discovery. Explainable Predictions. Meaningful Insights.*

</div>
