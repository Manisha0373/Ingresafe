# IngreSafe Automated Testing Suite (Node.js)

Contains **400 Selenium Web E2E tests**, **400 Appium Android E2E tests**, **Vulnerability & Security tests**, and **HTTP Load tests** with downloadable HTML/JSON reports.

## Prerequisites
1. Start the Django backend (`AndroidBackend/backend`):
   ```powershell
   ..\venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000
   ```
2. Start the React + Vite web app (`web-app`):
   ```powershell
   npm.cmd run dev
   ```
3. Install test dependencies (`tests`):
   ```powershell
   npm.cmd install
   ```

## Running Locally
- **Web E2E (400 Selenium test cases):** `npm.cmd run test:web`
- **Vulnerability & Security Suite:** `npm.cmd run test:security`
- **Load Test Suite (Autocannon):** `npm.cmd run test:load`
- **Android E2E (400 Appium test cases):** Start Appium (`npx appium`) with an emulator/device connected, then run `npm.cmd run test:android`

## Reports (Downloadable Artifacts)
All reports are written to `tests/reports/`:
- `reports/web/web-e2e-report.html` & `.json`
- `reports/android/android-e2e-report.html` & `.json`
- `reports/security/vulnerability-report.html` & `.json`
- `reports/load/load-report.json` & `.html`
