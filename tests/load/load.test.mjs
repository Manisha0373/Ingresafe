import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import autocannon from 'autocannon';
import axios from 'axios';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_BASE_URL = process.env.WEB_BASE_URL || 'http://127.0.0.1:5173';
const API_BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8000/api';

const reportDir = path.resolve(__dirname, '../reports/load');
fs.mkdirSync(reportDir, { recursive: true });

async function getTestToken() {
  const email = `load_${Date.now()}@ingresafe.test`;
  const password = 'SafeUser@123';

  await axios.post(
    `${API_BASE_URL}/create-account/`,
    { full_name: 'Load Test User', email, password, pregnancy_week: 20 },
    { validateStatus: () => true }
  );

  const loginRes = await axios.post(`${API_BASE_URL}/login/`, { email, password });
  return loginRes.data.access_token;
}

function runBench(opts) {
  return new Promise((resolve, reject) => {
    autocannon(opts, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}

async function main() {
  console.log('Starting IngreSafe Load Tests...');
  const token = await getTestToken();

  const targets = [
    {
      name: 'React Web App (GET /)',
      url: WEB_BASE_URL,
      method: 'GET',
      connections: 20,
      duration: 5,
    },
    {
      name: 'Django Analyze API (POST /api/ingredients/analyze/)',
      url: `${API_BASE_URL}/ingredients/analyze/`,
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ingredients_text: 'water, sugar, maltodextrin, palm oil, citric acid',
      }),
      connections: 15,
      duration: 5,
    },
    {
      name: 'Django ML Risk API (POST /api/ml/predict-ingredient-risk/)',
      url: `${API_BASE_URL}/ml/predict-ingredient-risk/`,
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ingredient: 'maltodextrin' }),
      connections: 15,
      duration: 5,
    },
    {
      name: 'Django Monthly Report API (GET /api/report/monthly/)',
      url: `${API_BASE_URL}/report/monthly/`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      connections: 15,
      duration: 5,
    },
  ];

  const results = [];
  for (const t of targets) {
    console.log(`Running load test: ${t.name}`);
    const res = await runBench(t);
    results.push({
      name: t.name,
      url: t.url,
      requestsTotal: res.requests.total,
      rpsAverage: res.requests.average,
      latencyAvgMs: res.latency.average,
      latencyP95Ms: res.latency.p97_5,
      latencyMaxMs: res.latency.max,
      errors: res.errors,
      timeouts: res.timeouts,
      non2xx: res.non2xx,
    });
  }

  fs.writeFileSync(
    path.join(reportDir, 'load-report.json'),
    JSON.stringify({ timestamp: new Date().toISOString(), results }, null, 2)
  );

  const htmlRows = results
    .map(
      (r) => `
      <tr>
        <td>${r.name}</td>
        <td>${r.requestsTotal}</td>
        <td>${r.rpsAverage}</td>
        <td>${r.latencyAvgMs} ms</td>
        <td>${r.latencyP95Ms} ms</td>
        <td>${r.errors + r.non2xx}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>IngreSafe Load Test Report</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 2rem; background: #fffdf7; color: #0f172a; }
    table { border-collapse: collapse; width: 100%; background: #fff; }
    th, td { border: 1px solid #e2e8f0; padding: 10px 14px; text-align: left; }
    th { background: #fff8e1; }
  </style>
</head>
<body>
  <h1>IngreSafe Load Test Report</h1>
  <p>Generated: ${new Date().toISOString()}</p>
  <table>
    <thead>
      <tr>
        <th>Target</th>
        <th>Total Requests</th>
        <th>Avg RPS</th>
        <th>Avg Latency</th>
        <th>P97.5 Latency</th>
        <th>Errors / Non-2xx</th>
      </tr>
    </thead>
    <tbody>${htmlRows}</tbody>
  </table>
</body>
</html>`;

  fs.writeFileSync(path.join(reportDir, 'load-report.html'), html);
  console.log('Load test reports saved to tests/reports/load/');

  const totalFailures = results.reduce((acc, r) => acc + r.errors + r.non2xx, 0);
  if (totalFailures > 0) {
    console.error(`Load test detected ${totalFailures} failed requests.`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
