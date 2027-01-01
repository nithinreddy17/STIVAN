# STIVAN | A rubric for startup idea reviews

A founder can inspect how a description scores against eight dimensions, then decide which assumptions to test with customers. Scores depend on the wording and fixed weights. They cannot estimate the probability of startup success.

## Fast offline demo

From PowerShell with Node 24, run the sample without a database, email service or paid API.

```powershell
cd backend
npm ci --ignore-scripts
npm test
node demo-rubric.js
```

The [campus book lending example](backend/demo-rubric.js) returned 15/100 in this review. Look at `breakdown` and `source`. Try replacing a vague claim with a concrete pilot description. A score change tells you what the rules reward. Only independent evidence can validate the business claim.

```mermaid
flowchart TD
 A[CLI fixture] --> B[Master evaluator]
 C[Authenticated idea API] --> D[Input checks]
 D --> B
 B --> E[Eight weighted dimensions]
 B --> F[Keyword assumptions]
 E --> G[Report]
 F --> G
 G --> H[CLI output]
 G -->|API path| I[(MongoDB history)]
```

## Optional local application

Use local MongoDB on port 27017 with a separate empty demo database. In `backend` after installation run the following. The local key lasts for this shell. For repeated use configure a private .env from .env.example. Keep development endpoints disabled.

```powershell
$env:JWT_SECRET = node -p "require('crypto').randomBytes(32).toString('hex')"
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/stivan_demo"
$env:CORS_ORIGIN = "http://localhost:3000"
npm start
```

In a second terminal from the repository root run the UI.

```powershell
cd frontend
npm ci --ignore-scripts
$env:CI="true"
npm test -- --watchAll=false --runInBand
$env:GENERATE_SOURCEMAP="false"
npm run build
npm start
```

Use [localhost:3000](http://localhost:3000) and backend port 5050. Signup includes DNS checks. Mail, chat and Vision integrations have separate requirements. Only the rubric demo is verified offline. Avoid submitting confidential ideas. Use the CLI when services are unavailable.

| Endpoint | Inputs and interpretation |
|---|---|
| `POST /api/auth/signup` and `/api/auth/login` | Email and password. Signup also requires name and matching confirmPassword. Use a Bearer token for stored ideas. |
| `POST /api/ideas/evaluate` | JSON title, description and optional teamStrength from 1 to 10. Returns heuristic results. |
| `GET /api/ideas` and `PUT /api/ideas/:id/re-evaluate` | Owner history and updated evaluation. No measured market demand. |
| `GET /api/vision/analyses` and `GET /api/vision/analysis/:id` | Signed-in owner reads only. The separate Vision generation path is outside this rubric evaluation. |

The [scorer](backend/services/advancedEvaluator.js) weights innovation 15%, market 20%, technical 15%, financial 20%, competition 10%, risk 10%, scalability 5% and social impact 5%. Legacy successProbability fields are uncalibrated. Older documentation and screens may still describe aspirational capabilities.

![Local Chromium home screen](docs/home.png)

Reviewed [fork snapshot](https://github.com/nithinreddy17/STIVAN/tree/28556bfcd6ed4073886a5c17d341c55a77d68fa3) of [upstream STIVAN](https://github.com/vamshi-deepak/STIVAN).
