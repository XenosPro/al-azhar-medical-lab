# Architecture

This document separates behavior verified in repository code from configuration that is managed or verified elsewhere.

## Components

### React and Vite frontend

The root application is a React/TypeScript single-page app built with Vite. Routes in `src/App.tsx` expose the public pages, appointment booking, authentication pages, dashboards, CKD interface, and LabVision interface. The frontend also contains the chatbot UI.

### CKD FastAPI service

`ai-service/app.py` defines `GET /health` and `POST /screen`. At startup it loads `ai-service/model.joblib`, which contains the saved preprocessing and classifier pipeline. The screen endpoint builds a one-row pandas frame from the request and calls the saved pipeline for a prediction and probabilities. The service currently configures permissive CORS origins in source; deployment-specific restrictions are not described here.

### Browser-based LabVision

LabVision runs in the frontend. `src/lib/bloodCellClassifier.ts` dynamically imports TensorFlow.js and calls `tf.loadGraphModel` for `${import.meta.env.BASE_URL}models/blood-cell/model.json`. The model JSON references three weight shards under `public/models/blood-cell/`. The image is processed in the browser. No separate LabVision FastAPI service was found.

### Chatbot FastAPI service

`chatbot-service/app.py` defines `GET /health` and `POST /chat`. It reads its Gemini API key and optional model/CORS settings from server-side environment variables, then calls the Google GenAI client. The frontend sends chat messages to the configured `VITE_CHATBOT_API_URL`, with a hosted URL fallback in the current frontend source. That fallback does not establish the hosting configuration or availability of the service.

### Supabase

`src/lib/supabase.ts` creates the browser client using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The frontend uses Supabase Auth and the `appointments` table. Admin access checks call `is_admin()`; the admin dashboard also calls `get_patient_names(user_ids)`.

No schema migrations, SQL definitions, or policy files were found in the repository. Table structure, RPC implementations, grants, authentication settings, and RLS policies must be verified in the Supabase project. Client-side route checks do not prove database authorization.

## Data flows

```text
Browser
|-- Supabase Auth and appointments table/RPCs
|-- CKD form --HTTP--> CKD FastAPI --> model.joblib pipeline
|-- Chat UI --HTTP--> Chatbot FastAPI --> Google GenAI API
`-- LabVision image --local inference--> TensorFlow.js model files
```

### Appointment flow

The booking page reads the current user. It inserts an appointment with `user_id` for a signed-in user or guest name/phone fields for a guest. The patient dashboard queries rows for the current `user_id` and can request a status update. The admin dashboard reads appointment rows, calls the patient-name RPC for registered users, and updates appointment status. Whether database policies permit or restrict each operation is unverified here.

### CKD flow

The frontend sends CKD screening fields to the configured AI service URL at `/screen`. The service validates the request with Pydantic, converts the values to a pandas row, and calls the saved scikit-learn pipeline.

### LabVision flow

The frontend loads the graph model lazily from the Vite public asset path and evaluates a selected cell image locally. Model loading requires the JSON and all three shard files at their current paths.

### Chatbot flow

The frontend sends a conversation payload to the chatbot `/chat` endpoint. The service builds GenAI content and makes a server-side provider request using private configuration. The API key is not sent from the browser.

## Verified versus unresolved

- **Verified in source:** component boundaries, endpoint paths, frontend environment variable names, model asset paths, table/RPC names used by the frontend.
- **Unverified:** Supabase policies and schema, external API/service hosting, production CORS settings, production environment configuration, and Keras-to-TensorFlow.js model lineage.
