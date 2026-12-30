import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import autocannon from 'autocannon';
import axios from 'axios';
import { expect } from 'chai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_BASE_URL = process.env.WEB_BASE_URL || 'http://127.0.0.1:5173';
const API_BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8000/api';

const reportDir = path.resolve(__dirname, '../reports/load');
fs.mkdirSync(reportDir, { recursive: true });

function runBench(opts) {
  return new Promise((resolve, reject) => {
    autocannon(opts, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}

const sampleIngredients = [
  'water', 'sugar', 'maltodextrin', 'palm oil', 'citric acid',
  'aspartame', 'salt', 'rice', 'wheat', 'soy lecithin',
];

describe('IngreSafe Load & Performance Suite — 400 Test Cases', function () {
  this.timeout(120000);
  let token = '';
  const benchResults = [];

  before(async function () {
    const email = `load_${Date.now()}@ingresafe.test`;
    const password = 'SafeUser@123';
    await axios.post(
      `${API_BASE_URL}/create-account/`,
      { full_name: 'Load Test User', email, password, pregnancy_week: 20 },
      { validateStatus: () => true }
    );
    const loginRes = await axios.post(`${API_BASE_URL}/login/`, { email, password });
    token = loginRes.data.access_token;
  });

  after(function () {
    fs.writeFileSync(
      path.join(reportDir, 'load-summary.json'),
      JSON.stringify({ timestamp: new Date().toISOString(), benchResults }, null, 2)
    );
  });

  // 1-4: Autocannon Sustained Concurrency Benchmarks
  it('LOAD-001: Autocannon React Web App sustained load (20 connections, 3s)', async () => {
    const res = await runBench({ url: WEB_BASE_URL, connections: 20, duration: 3 });
    benchResults.push({ target: 'Web App /', rps: res.requests.average, avgMs: res.latency.average, errors: res.errors + res.non2xx });
    expect(res.errors + res.non2xx).to.equal(0);
  });

  it('LOAD-002: Autocannon /api/ingredients/analyze/ sustained load (15 connections, 3s)', async () => {
    const res = await runBench({
      url: `${API_BASE_URL}/ingredients/analyze/`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients_text: 'water, sugar, maltodextrin, palm oil' }),
      connections: 15,
      duration: 3,
    });
    benchResults.push({ target: 'Analyze API', rps: res.requests.average, avgMs: res.latency.average, errors: res.errors + res.non2xx });
    expect(res.errors + res.non2xx).to.equal(0);
  });

  it('LOAD-003: Autocannon /api/ml/predict-ingredient-risk/ sustained load (15 connections, 3s)', async () => {
    const res = await runBench({
      url: `${API_BASE_URL}/ml/predict-ingredient-risk/`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredient: 'maltodextrin' }),
      connections: 15,
      duration: 3,
    });
    benchResults.push({ target: 'ML Predict API', rps: res.requests.average, avgMs: res.latency.average, errors: res.errors + res.non2xx });
    expect(res.errors + res.non2xx).to.equal(0);
  });

  it('LOAD-004: Autocannon /api/report/monthly/ sustained load (15 connections, 3s)', async () => {
    const res = await runBench({
      url: `${API_BASE_URL}/report/monthly/`,
      headers: { Authorization: `Bearer ${token}` },
      connections: 15,
      duration: 3,
    });
    benchResults.push({ target: 'Monthly Report API', rps: res.requests.average, avgMs: res.latency.average, errors: res.errors + res.non2xx });
    expect(res.errors + res.non2xx).to.equal(0);
  });

  // 5-104: 100 Ingredient Analysis Latency & Concurrency Cases
  for (let i = 0; i < 100; i++) {
    const ing = sampleIngredients[i % sampleIngredients.length];
    it(`LOAD-${String(5 + i).padStart(3, '0')}: /api/ingredients/analyze/ responds < 2000ms for "${ing}" (#${i + 1})`, async () => {
      const start = Date.now();
      const res = await axios.post(
        `${API_BASE_URL}/ingredients/analyze/`,
        { ingredients_text: `${ing}, water` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(res.status).to.equal(200);
      expect(Date.now() - start).to.be.below(2000);
    });
  }

  // 105-204: 100 ML Prediction Latency Cases
  for (let i = 0; i < 100; i++) {
    const ing = sampleIngredients[i % sampleIngredients.length];
    it(`LOAD-${String(105 + i).padStart(3, '0')}: /api/ml/predict-ingredient-risk/ responds < 2000ms for "${ing}" (#${i + 1})`, async () => {
      const start = Date.now();
      const res = await axios.post(
        `${API_BASE_URL}/ml/predict-ingredient-risk/`,
        { ingredient: ing },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(res.status).to.equal(200);
      expect(Date.now() - start).to.be.below(2000);
    });
  }

  // 205-304: 100 Profile, History & Report Read Load Cases
  const readPaths = ['/profile/', '/scan/history/', '/report/monthly/', '/ingredient/details/?ingredient=sugar'];
  for (let i = 0; i < 100; i++) {
    const p = readPaths[i % readPaths.length];
    it(`LOAD-${String(205 + i).padStart(3, '0')}: GET ${p} responds < 2000ms (#${i + 1})`, async () => {
      const start = Date.now();
      const res = await axios.get(`${API_BASE_URL}${p}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(res.status).to.equal(200);
      expect(Date.now() - start).to.be.below(2000);
    });
  }

  // 305-400: 96 Web App Route & Dataset Load Cases
  const webPaths = ['/', '/welcome', '/login', '/register', '/data/hidden_to_ingredient.json', '/data/ingredient_to_hidden.json'];
  for (let i = 0; i < 96; i++) {
    const p = webPaths[i % webPaths.length];
    it(`LOAD-${String(305 + i).padStart(3, '0')}: Web GET ${p} responds 200 < 1500ms (#${i + 1})`, async () => {
      const start = Date.now();
      const res = await axios.get(`${WEB_BASE_URL}${p}`);
      expect(res.status).to.equal(200);
      expect(Date.now() - start).to.be.below(1500);
    });
  }
});
