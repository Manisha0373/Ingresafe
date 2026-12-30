# IngreSafe Web Application (React + Vite + TypeScript)

Web counterpart of the **IngreSafe** Android application, built to share the exact same **Django REST Framework** backend, **MySQL (`ingresafe_db`)** database, and **scikit-learn ML ingredient risk model** without modifying the Android app or backend.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React
- **Client-Side OCR:** `tesseract.js` (replaces Android ML Kit Text Recognition for camera/image label scanning)
- **Backend (Existing):** Python / Django + Django REST Framework + SimpleJWT (`AndroidBackend/backend`)
- **Database (Existing):** MySQL (`ingresafe_db`)
- **ML Model (Existing):** scikit-learn TF-IDF vectorizer + classifier (`api/ml/ingredient_risk_model.pkl`)

---

## System Architecture

```text
Android App (IngreSafe2) ──┐
                           ├──► Django REST APIs (/api/*) ──► MySQL (ingresafe_db)
React + Vite Web (web-app) ┘          │
                                      └──► ML Risk Model (.pkl) & Media Storage
```

---

## Folder Structure

```text
web-app/
├── public/
│   ├── data/
│   │   ├── hidden_to_ingredient.json
│   │   └── ingredient_to_hidden.json
│   └── hero-banner.png
├── src/
│   ├── components/ui/       # Button, Card, Input, Modal, RiskBadge, Skeleton
│   ├── layouts/             # Responsive desktop sidebar + mobile bottom nav
│   ├── pages/               # All feature pages (Auth, Dashboard, Scan, Review, Results, etc.)
│   ├── routes/              # ProtectedRoute & PublicOnlyRoute
│   ├── services/            # Axios client + auth, scan, ingredient, profile services
│   ├── store/               # AuthContext & ToastContext
│   ├── types/               # Exact API request/response TypeScript interfaces
│   └── utils/               # Validation & media URL helpers
├── .env
├── .env.example
└── vite.config.ts           # Proxies /api and /media to Django backend
```

---

## Android-to-Web Feature Parity

| Android Activity | Web Route | Status |
| :--- | :--- | :--- |
| `SplashActivity`, `OnboardingActivity*` | `/welcome` | Implemented |
| `LoginActivity`, `CreateAccountActivity`, `ForgotPasswordActivity` | `/login`, `/register`, `/forgot-password` | Implemented |
| `MainActivity` | `/dashboard` | Implemented |
| `ScanActivity`, `UploadImageActivity`, `ManualEntryActivity` | `/scan` (Camera OCR, Upload OCR, Manual) | Implemented |
| `ReviewIngredientsActivity` | `/review` | Implemented |
| `AnalysisResultsActivity`, `ScanSavedActivity` | `/results`, `/scans/:scanId` | Implemented |
| `IngredientDetailsActivity`, `ImpactOfIngredientsActivity`, `SaferAlternativesActivity` | `/ingredients/:name` | Implemented |
| `FindHiddenIngredientsActivity`, `HiddenIngredientDetailsActivity` | `/hidden-ingredients` | Implemented |
| `HistoryActivity` | `/history` | Implemented |
| `ReportActivity` | `/reports` | Implemented |
| `ProfileActivity` | `/profile` | Implemented |
| `SettingsActivity`, `AboutActivity`, `PremiumActivity` | `/settings`, `/about`, `/premium` | Implemented |

---

## API Integration

All requests use `VITE_API_BASE_URL` (default `/api` via Vite dev proxy to `VITE_BACKEND_ORIGIN=http://127.0.0.1:8000`) with JWT `Authorization: Bearer <access_token>`:

- `POST /api/create-account/`
- `POST /api/login/`
- `POST /api/reset-password/`
- `GET /api/profile/` & `POST /api/profile/update/` (multipart form)
- `POST /api/ingredients/analyze/`
- `POST /api/ml/predict-ingredient-risk/`
- `POST /api/scan/save/`, `GET /api/scan/history/`, `GET /api/scan/detail/`, `DELETE /api/delete-scan/`
- `GET /api/report/monthly/?month=YYYY-MM`
- `GET /api/ingredient/details/`, `ingredient/hidden/`, `ingredient/impact/`, `ingredient/alternatives/`

---

## Running Locally

1. **Start the existing Django backend** (from `AndroidBackend/backend`):
   ```bash
   ..\venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000
   ```
2. **Start the React + Vite web app** (from `web-app`):
   ```bash
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

3. **Production Build**:
   ```bash
   npm run build
   ```
   Set `VITE_API_BASE_URL` to your deployed Django `/api` URL before building if not serving behind the same origin.
