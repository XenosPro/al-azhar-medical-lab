# Setup and local development

These commands are documented from repository files. They have not all been run from a clean clone. Items marked **unverified** depend on missing declarations, private credentials, or data not included in the public repository.

## Frontend

Requirements: Node.js compatible with the Vite version in the lockfile and npm. Vite 8 requires Node.js 20.19+ or 22.12+; see the [Vite guide](https://vite.dev/guide/).

From the repository root:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Before using authentication or appointment pages, set these variables privately in `.env.local`:

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL used by the browser client. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key used by the browser client. |
| `VITE_AI_SERVICE_URL` | CKD service base URL; source defaults to `http://127.0.0.1:8001`. |
| `VITE_CHATBOT_API_URL` | Chatbot endpoint URL; source has a hosted fallback. Configure the intended local or deployed endpoint explicitly. |

The frontend build command is:

```powershell
npm run build
```

Build success without valid Supabase configuration has not been verified. Do not put server-side Gemini credentials in frontend variables.

## CKD API

From the repository root:

```powershell
Set-Location ai-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --reload --port 8001
```

The API loads `model.joblib` relative to `ai-service/app.py`. The existing pinned requirements cover the service imports. Startup has not been verified from a clean clone.

## Chatbot API

From the repository root:

```powershell
Set-Location chatbot-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app:app --reload --port 8000
```

Set `GEMINI_API_KEY` privately in `chatbot-service/.env`. `GEMINI_MODEL` and `FRONTEND_ORIGIN` are also read by the service; the template provides example values. The pinned requirements were installed, and the chatbot application import and health check passed in the temporary verification clone. A live Gemini API request was intentionally not tested.

## Browser-based LabVision

Start the frontend with Supabase configuration and sign in, then open `/lab-vision`. Runtime inference is performed in the browser. The frontend expects:

```text
public/models/blood-cell/model.json
public/models/blood-cell/group1-shard1of3.bin
public/models/blood-cell/group1-shard2of3.bin
public/models/blood-cell/group1-shard3of3.bin
```

These files are present in the repository. A clean-clone browser inference session has not been tested as part of this documentation work.

## CKD training and evaluation

`train_model.py` and `evaluate_model.py` import `ucimlrepo`, which is not in the current `ai-service/requirements.txt`. The scripts also fetch UCI dataset ID 336 over the network. **Unverified prerequisite:** add and install an approved training dependency declaration before using these commands.

After that declaration is available, the intended sequence is:

```powershell
Set-Location ai-service
python train_model.py
python evaluate_model.py
```

`evaluate_model.py` is currently an untracked local file, so it is not available in a fresh GitHub clone unless separately approved and published.

## LabVision training and evaluation

The notebooks and evaluation scripts use TensorFlow/Keras, NumPy, scikit-learn, and Matplotlib. No LabVision dependency file is currently provided, so compatible versions remain **unverified**. The scripts expect images under `ai-service/vision/data/cell_images` and the evaluation scripts load `ai-service/vision/best_blood_cell_model.keras`. The dataset and vision files are not all tracked, and dataset redistribution is unresolved. Consequently, a fresh-clone training/evaluation workflow cannot currently be claimed as reproducible.
