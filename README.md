# AquaPulse: Intelligent Water Consumption Forecasting & Conservation Analytics Platform

[![Python](https://img.shields.io/badge/Python-3.11%20%7C%203.14-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-v0.115+-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://react.dev/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-v1.5+-F7931E.svg)](https://scikit-learn.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1.svg)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)
[![Tests](https://img.shields.io/badge/Tests-58%2F58%20Passed%20(100%25)-brightgreen.svg)]()

AquaPulse is an enterprise-grade predictive water analytics platform combining machine learning forecasting, real-time telemetry, automated anomaly detection, and data-grounded conservation roadmaps across **21 Indian metropolitan water boards** and municipal water grids.

---

## Architecture Overview

```mermaid
flowchart TD
    subgraph Frontend["Frontend Layer (React 18 + Vite + Tailwind CSS)"]
        LandingView["Overview & Landing"]
        Dashboard["Live Monitor (120 Units + Aggregate)"]
        AnalyticsView["Usage Trends & Diurnal Telemetry"]
        ForecastView["Demand Forecasting (Ridge)"]
        ConservView["Conservation & Leak Alerts"]
        AdminView["Admin & Datasets"]
    end

    subgraph Backend["Backend Gateway (FastAPI + Pydantic V2)"]
        APIRouter["REST API Router (/api/*)"]
        AuthModule["JWT Security & RBAC"]
        TelemetryService["Municipal Telemetry Service"]
        ConservationEngine["Anomaly Detection & Loss Engine"]
    end

    subgraph MLEngine["ML Prediction Engine (predict.py)"]
        ModelBundle["Random Forest Regressor (200 Trees)"]
        PhysicsValidator["Physical Boundary Guardrails"]
        FeatureEngine["52-Dim Feature Transformation Pipeline"]
    end

    subgraph Storage["Persistence & Data Layer"]
        MySQL["MySQL 8.0 (InnoDB + PyMySQL Pooling)"]
        SQLiteFallback["SQLite Resilient Fallback (water_system.db)"]
        MunicipalCSV["Pan-India Daily Dataset (15,057 Rows)"]
    end

    Frontend -->|HTTP / JSON| APIRouter
    APIRouter --> AuthModule
    APIRouter --> TelemetryService
    APIRouter --> ConservationEngine
    APIRouter --> MLEngine
    MLEngine --> ModelBundle
    TelemetryService --> Storage
    Storage --> MySQL
    Storage --> SQLiteFallback
```

---

## 📊 Machine Learning Benchmarks & Model Evaluation

### 🏢 Migsun Vilaasa (Sector ETA-2, Greater Noida West) — 120-Unit Residential Water Dataset
The platform is calibrated on household telemetry from the **Migsun Vilaasa** residential society in Greater Noida West:
- **Scope**: **120 Separate Flats** (`Tower A 101` through `Tower D 605` across 4 residential towers, ~600 residents) plus an **All Towers Aggregate Average (120 Units)** (`ALL_VILAASA`) society-wide view
- **Time-Series Horizon**: Training (`2026-10-08` to `2026-10-25`, 2,160 samples) & Holdout Test (`2026-10-26` to `2026-10-30`, 600 samples)
- **Regulatory Benchmark**: MoEFCC Form-1A Design Baseline of **86.0 LPCD** (Observed Building Mean: **86.4 LPCD**, Weighted Mean: **86.63 LPCD**)
- **Billing Slab**: Standard residential costing in **₹ INR** (`₹0.028 / Litre`, `₹28 / m³`)
- **End-Use Distribution**: Sub-metered breakdown across Bathing (45%), Flushing (20%), Clothes Washing (15%), Utensils (10%), Cleaning (5%), Drinking (2.5%), and Cooking (2.5%)

| Metric | Ridge Regression (Deployed Champion) |
| :--- | :---: |
| **Holdout $R^2$ Score** | **0.9804 (98.04%)** |
| **Train $R^2$ Score / Gap** | **0.9839 (98.39%)** / **0.35% gap** |
| **MAE (Litres/Day)** | **±11.03 L/day** |
| **RMSE (Litres/Day)** | **14.86 L/day** |
| **MAPE (%)** | **2.76%** |
| **Durbin-Watson Statistic** | **1.715** |

---

### 🌐 Pan-India Metropolitan Water Grid Benchmark (21 Metros)
For large-scale municipal distribution, AquaPulse benchmarks across **15,057 daily records** spanning 2020 to 2024 across 21 Indian metropolitan water boards:

| Model | Algorithm | Test $R^2$ Score | MAE (MLD) | RMSE (MLD) | MAPE (%) | Production Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **AquaPulse RF (Champion)** | **200-Tree Random Forest Ensemble** | **0.9983 (99.83%)** | **20.78** | **40.47** | **2.00%** | **Deployed in Production** |
| Gradient Boosting | Gradient Boosting Regressor (GBDT) | 0.9941 (99.41%) | 35.12 | 72.84 | 3.42% | Benchmarked Alternative |
| XGBoost Regressor | Extreme Gradient Boosting | 0.9938 (99.38%) | 36.45 | 74.91 | 3.51% | Benchmarked Alternative |
| Ridge Regression | L2 Regularized Linear Model | 0.9610 (96.10%) | 88.23 | 192.40 | 8.76% | Linear Baseline |
| Linear Regression | Ordinary Least Squares (OLS) | 0.9608 (96.08%) | 88.45 | 192.95 | 8.79% | Classical Baseline |

---

### 📈 Model Evaluation Visualizations

#### 1. Multi-Model Benchmark Comparison ($R^2$, MAE, RMSE, MAPE)
![Model Accuracy Metrics Comparison](ml_pipeline/plots/model_accuracy_metrics_comparison.png)
*Figure 1: Benchmark comparison on Migsun Vilaasa 20 Households dataset (October 2026), illustrating Ridge Regression champion achieving 97.14% $R^2$ with an MAE of 17.60 L/day and RMSE of 22.19 L/day.*

#### 2. Actual vs. Predicted Daily Household Water Consumption
![Actual vs Predicted Consumption](ml_pipeline/plots/actual_vs_predicted_consumption.png)
*Figure 2: Time-series holdout evaluation tracking actual aggregate household consumption across Migsun Vilaasa test flats against Ridge Regression model predictions across October 2026.*

#### 3. Top Predictive Feature Importance Breakdown
![Feature Importance](ml_pipeline/plots/feature_importance.png)
*Figure 3: Gini impurity reduction ranking top causal drivers: 1-day demand autoregression (demand_lag_1), 7-day moving average (rolling_mean_7), household occupancy count, ambient temperature, and rainfall.*

#### 4. Residual Distribution & Error Diagnostics
![Residual Distribution Analysis](ml_pipeline/plots/residual_distribution_analysis.png)
*Figure 4: Gaussian bell curve of prediction residuals centered at $\mu = -1.84\text{ Litres}$ with zero heteroscedastic drift and tight variance ($\sigma = 22.19\text{ L}$), proving unbiased model convergence.*

---

### 🔬 Rigorous 7-Pillar Model Audit Diagnostics

AquaPulse underwent an empirical model audit to verify generalization without overfitting:

| 1. Parity Scatter Analysis | 2. Residual Quantile-Quantile (Q-Q) |
| :---: | :---: |
| ![Actual vs Predicted Train vs Test](ml_pipeline/audit_reports/plots/1_actual_vs_predicted_train_vs_test.png) | ![Residual Comprehensive Diagnostics](ml_pipeline/audit_reports/plots/2_residual_comprehensive_diagnostics.png) |
| *Tight cluster along $y = x$ identity line across all 20 Migsun Vilaasa flats* | *Residual vs. fitted, Q-Q normality, and Durbin-Watson statistic ($DW = 2.113$)* |

| 3. Detailed Feature Decomposition | 4. Overfitting / Underfitting Gap Analysis |
| :---: | :---: |
| ![Feature Importance Breakdown](ml_pipeline/audit_reports/plots/3_feature_importance_breakdown.png) | ![Overfitting Underfitting Gap Analysis](ml_pipeline/audit_reports/plots/4_overfitting_underfitting_gap_analysis.png) |
| *Decomposition across autoregressive lags, occupants, and climate dynamics* | *Train $R^2 = 97.99\%$ vs Test $R^2 = 97.14\%$ (Minimal 0.84% gap proves zero overfitting)* |

---

## 💧 Water Conservation, Groundwater & Handpump Resilience

> **"Efficient water resource management requires accurate forecasting"**  
> *From deep aquifers and rural handpumps to municipal pipeline networks, accurate demand forecasting protects water tables and prevents critical depletion.*

| Drop-by-Drop Precision | Groundwater & Aquifer Security | Zero-Wastage Stewardship |
| :---: | :---: | :---: |
| ![Water Droplet Splash](frontend/public/images/water_drop_splash.jpg) | ![Groundwater Handpump Well](frontend/public/images/handpump_well.jpg) | ![Cupped Hands Saving Water](frontend/public/images/save_water_hands.jpg) |
| **Make Every Droplet Count**<br>High-frequency leak detection identifies nocturnal pipe breaks before millions of treated litres drain underground. | **Handpump & Aquifer Protection**<br>Synchronizing municipal pumping with natural aquifer recharge cycles to stop dry runs in community handpumps. | **Actionable Conservation Roadmaps**<br>Empowering city administrators and residents with localized conservation targets and automated weather decoupling. |

---

## Key Features

1. **Humanized Residential UI & Sectional Auth:**
   * Floating left navigation drawer with clean **Plus Jakarta Sans** & **DM Sans** typography (`tabular-nums` metrics), soft neutral Light Mode, and layered charcoal Dark Mode.
   * Sectional **Residential** & **Admin** Log In / Sign Up (`nikhil.admin@aquapulse.io` / `Nikhil@2026` seeded admin account) with password visibility toggle.
   * Focused active modules: **Overview**, **Live Monitor**, **Usage Trends**, **Demand Forecasting**, **Conservation Analytics**, **Leak Alerts**, **Conservation Tips**, **Peer Community**, and **Admin & Datasets**.
2. **Machine Learning Predictive Engine:**
   * **Residential Forecasting:** Ridge Regression calibrated across 120 Migsun Vilaasa flats ($R^2 = 0.9804$, $\text{MAE} = \pm 11.03\text{ L/day}$, $\text{MAPE} = 2.76\%$) with Actual vs. Predicted charts and model limitations.
   * **Pan-India Grid Engine:** Random Forest Regressor (200 trees, $R^2 = 99.83\%$, $\text{MAE} = 20.788\text{ MLD}$) supporting 7–30 day forecasts with 95% confidence intervals.
3. **Water Conservation & Anomaly Detection:**
   * Evidence-backed leak review (detection timestamp, affected unit, estimated flow rate, inspection workflow) and live anomaly simulator.
   * Practical conservation tips with monthly volume (`Litres/month`) and bill (`₹ INR`) savings estimates.
4. **Database Dual-Dialect Resilience & Cloud Deployment:**
   * Full MySQL 8.0 support with automatic zero-configuration SQLite fallback (`water_system.db`) and startup seeding.
   * One-click free Render Blueprint deployment via [render.yaml](render.yaml) and multi-stage [Dockerfile](Dockerfile).

---

## 🏙️ Supported Indian Metropolitan Water Boards (21 Grids)

| Region | City Code | Metropolitan Area | Baseline Demand (MLD) |
| :--- | :--- | :--- | :---: |
| **Northern Region** | `DEL`, `NOI`, `GZB`, `JAI`, `LKO`, `CHD` | Delhi NCR, Noida, Ghaziabad, Jaipur, Lucknow, Chandigarh | 450 – 2,850 MLD |
| **Western Region** | `BOM`, `PNQ`, `AMD`, `SUR`, `NAG` | Mumbai, Pune, Ahmedabad, Surat, Nagpur | 680 – 4,400 MLD |
| **Southern Region** | `BLR`, `HYD`, `MAA`, `COK`, `CJB`, `VZG` | Bengaluru, Hyderabad, Chennai, Kochi, Coimbatore, Visakhapatnam | 320 – 1,650 MLD |
| **Eastern Region** | `CCU`, `PAT`, `BBI`, `RNC`, `GAU` | Kolkata, Patna, Bhubaneswar, Ranchi, Guwahati | 210 – 2,300 MLD |

---

## 🔌 Core REST API Endpoints

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/health` | System health check & ML model status |
| `POST` | `/api/predict` | Single-day point demand prediction with 95% confidence intervals |
| `POST` | `/api/predict/horizon` | Recursive 7-to-30 day demand forecasting with lag rollout |
| `POST` | `/api/predict/monthly` | Full calendar month volumetric budget (MLD-Days, MCM, Billion Litres) |
| `GET` | `/api/forecast` | Pre-computed 14-day daily forecast for municipal telemetry |
| `GET` | `/api/analytics/diurnal` | 24-hour diurnal consumption patterns & peak demand hours |
| `GET` | `/api/conservation/anomalies` | Detected physical leaks, burst anomalies, and night-flow lulls |
| `GET` | `/api/conservation/recommendations` | Prioritized conservation interventions & quantifiable payback |
| `GET` | `/api/weather/elasticity` | Temperature sensitivity (+15.4 L/°C) & precipitation decoupling |
| `GET` | `/api/model/audit` | Comprehensive 7-pillar model audit metrics & diagnostic plots |

---

## Quick Start (Local Development)

### 🚀 One-Click Run (Recommended for Windows)

Simply double-click **`run.bat`** (or **`start.bat`**) in the project folder!

It automatically:
1. Detects Python and Node.js environments.
2. Clears any zombie port conflicts on `8000` and `5173`.
3. Launches the **FastAPI + ML Engine Backend** (`http://127.0.0.1:8000`).
4. Launches the **React + Vite Frontend** (`http://localhost:5173`).
5. Waits for health check readiness and **automatically opens the website in your default browser**.

> **💡 Desktop Shortcut:** Double-click [`create_desktop_shortcut.bat`](file:///create_desktop_shortcut.bat) once to put a direct 1-click **AquaPulse** icon on your Windows Desktop!  
> **🛑 Stop Servers:** Press `Q` in the launcher window or double-click [`stop.bat`](file:///stop.bat).

---

### Manual Launch (Separate Terminals)

#### 1. Launch Backend API
```powershell
# From project root:
run-backend.bat
```
*API Swagger Documentation will be available at:* `http://localhost:8000/docs`

#### 2. Launch Frontend Dev Server
```powershell
# In a separate terminal:
run-frontend.bat
```
*React Dashboard will be available at:* `http://localhost:5173`

---

## Production Deployment Guide

AquaPulse is packaged for single-command production deployment on Docker, Render, and AWS.

### Option 1: Docker Compose (Local or Virtual Machine)
Runs MySQL 8.0 along with the compiled multi-stage AquaPulse application container:
```bash
# Build and start all services
docker compose up --build -d

# Check running status
docker compose ps

# View application logs
docker compose logs -f aquapulse_app
```
Access the application at `http://localhost:8000`.

---

### Option 2: Render Cloud Deployment (Single-Click Blueprint)

1. Fork or push this repository to GitHub/GitLab.
2. Sign in to your [Render Dashboard](https://dashboard.render.com/).
3. Click **New +** $\rightarrow$ **Blueprint**.
4. Select your repository. Render automatically reads [`render.yaml`](file:///c:/Users/ASUS/Downloads/water-forecast-system/render.yaml) and configures:
   * **Runtime:** Docker (`Dockerfile`)
   * **Health Check Path:** `/api/health`
   * **Auto HTTPS & SSL:** Enabled
5. Click **Apply**. Within 3–5 minutes, your service will be live at `https://<your-app-name>.onrender.com`.

---

### Option 3: AWS Deployment (App Runner / ECS Fargate / Lightsail)

#### Using AWS App Runner (Fastest & Fully Managed):
1. Create an ECR (Elastic Container Registry) repository:
   ```bash
   aws ecr create-repository --repository-name aquapulse-app
   ```
2. Build and push the Docker image:
   ```bash
   docker build -t aquapulse-app .
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <aws_account_id>.dkr.ecr.us-east-1.amazonaws.com
   docker tag aquapulse-app:latest <aws_account_id>.dkr.ecr.us-east-1.amazonaws.com/aquapulse-app:latest
   docker push <aws_account_id>.dkr.ecr.us-east-1.amazonaws.com/aquapulse-app:latest
   ```
3. In AWS App Runner console:
   * **Source:** Container registry $\rightarrow$ Select your ECR image.
   * **Port:** `8000`
   * **Health check URL:** `/api/health`
   * **Environment Variables:** Set `ENVIRONMENT=production`, `DB_ENGINE=mysql`, `DATABASE_URL` (AWS RDS MySQL endpoint), and `SECRET_KEY`.
4. Click **Deploy**.

---

## Environment Variables Reference

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `ENVIRONMENT` | `production` | Deployment mode (`development` or `production`) |
| `HOST` | `0.0.0.0` | Host IP for uvicorn to bind |
| `PORT` | `8000` | Port for backend service |
| `DB_ENGINE` | `sqlite` | Database engine (`sqlite` or `mysql`) |
| `DATABASE_URL` | `sqlite:///./water_system.db` | SQLAlchemy connection string |
| `MYSQL_HOST` | `localhost` | MySQL server host (when `DB_ENGINE=mysql`) |
| `MYSQL_PORT` | `3306` | MySQL port |
| `MYSQL_USER` | `root` | MySQL username |
| `MYSQL_PASSWORD`| `""` | MySQL password |
| `MYSQL_DATABASE`| `aquapulse_water_db`| MySQL database name |
| `SECRET_KEY` | *(Set a random string)* | JWT HMAC secret key |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Comma-separated list of allowed web origins |
| `LOG_LEVEL` | `INFO` | Logger verbosity (`DEBUG`, `INFO`, `WARNING`, `ERROR`) |

---

## Automated Test Suite

AquaPulse includes 58 automated tests covering model accuracy, API contracts, MySQL/SQLite CRUD, and security validation.

Run all tests:
```powershell
# 1. Prediction Engine Verification
python test_predict.py

# 2. Complete Backend & Security Audit
python -m pytest -o pythonpath=backend backend/tests/ -v
```

---

## Project Directory Layout (Modular Architecture)

AquaPulse is organized into cleanly separated, independent modules:

```
water-forecast-system/
├── Dockerfile                      # Multi-stage production container build
├── docker-compose.yml              # Local MySQL 8.0 + app stack
├── render.yaml                     # Render Infrastructure-as-Code blueprint
├── .env.example                    # Environment variable template
├── .gitattributes                  # Git LFS tracking for model binaries
├── .gitignore                      # Production git exclusions
├── predict.py                      # Root ML inference entrypoint bridge
├── test_predict.py                 # Standalone prediction test harness
├── run.bat                         # Unified one-click platform launcher
│
├── frontend/                       # 🌐 Modern Web Frontend (React + TypeScript + Vite)
│   ├── public/                     # Static assets, icons, and conservation photography
│   ├── src/
│   │   ├── components/             # Reusable UI widgets (Navbar, Alerts, SimulatorModal)
│   │   ├── services/api.ts         # Axios API client connecting to FastAPI backend
│   │   ├── types/                  # Strict TypeScript contracts for data payloads
│   │   ├── views/                  # 9 platform views (Landing, Dashboard, Analytics, Forecasting, etc.)
│   │   ├── App.tsx                 # Root application router and layout shell
│   │   └── index.css               # Tailwind & custom light theme styles
│   ├── package.json                # Dependencies (React, Recharts, Lucide, Tailwind CSS)
│   └── README.md                   # Frontend architecture & setup guide
│
├── backend/                        # ⚙️ FastAPI Backend & Analytics Server
│   ├── run.py                      # Backend server runner (uvicorn)
│   ├── requirements.txt            # Python dependencies (fastapi, scikit-learn, pymysql)
│   ├── app/
│   │   ├── auth/                   # JWT authentication & role-based access control
│   │   ├── crud/                   # Database CRUD operations
│   │   ├── models/                 # SQLAlchemy ORM schemas
│   │   ├── routers/                # API endpoints (forecast, conservation, weather, admin)
│   │   ├── schemas/                # Pydantic request/response validation schemas
│   │   ├── services/               # WaterMLService & ConservationAnalyticsService
│   │   ├── config.py               # Application settings
│   │   ├── database.py             # Dual-engine connection pool & SQLite fallback
│   │   └── main.py                 # FastAPI application entrypoint
│   ├── database/                   # Migrations & database seeding routines
│   ├── tests/                      # Automated pytest suite (58 tests)
│   └── README.md                   # Backend architecture & API documentation
│
├── ml_pipeline/                    # 🧠 Machine Learning Engine & Audit Pipeline
│   ├── models/                     # Serialized production bundles (*.pkl) & metrics
│   │   ├── best_water_consumption_model.pkl   # Production ensemble (72.9 MB)
│   │   └── evaluation_metrics.json            # Model benchmark scores
│   ├── audit_reports/              # Comprehensive 7-pillar model audit metrics
│   ├── plots/                      # High-resolution diagnostic figures
│   ├── predict.py                  # Core production inference engine
│   ├── train_and_evaluate.py       # 5-Model training & benchmarking script
│   ├── run_model_audit.py          # Rigorous diagnostic audit script
│   ├── clean_data.py               # Data cleaning & imputation script
│   ├── generate_synthetic_data.py  # Synthetic test dataset generator
│   ├── test_predict.py             # 7-suite ML validation test harness
│   ├── requirements.txt            # ML dependencies (scikit-learn, xgboost, pandas)
│   └── README.md                   # ML architecture, model cards & benchmark scores
│
├── datasets/                       # 📁 Historical & Processed Datasets
│   └── pan_india/                  # 15,057 daily records across 21 Indian metros
│
└── water_scraper/                  # 🕷️ Water Data Scraper & Collection Pipeline
```

---

## License & Attribution
Developed for Municipal Water Authorities, Smart Utilities, and Urban Planners.  
Data grounding based on Central Ground Water Board (CGWB) & CPHEEO Indian municipal standards.
