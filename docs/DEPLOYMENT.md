# Deployment

This document records repository configuration and code requirements. It does not claim that a current production deployment was independently checked.

## Frontend

The repository contains `vercel.json` with a catch-all rewrite to `/index.html`, supporting client-side route fallback. This is the only deployment configuration verified here. The root README previously contained a deployment URL and automatic-deployment statement; those were not retained because this documentation review did not verify the live service or GitHub/Vercel connection.

Frontend environment variable names referenced by source:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_AI_SERVICE_URL`
- `VITE_CHATBOT_API_URL`

Vite variables are exposed to browser code when compiled. They must not contain server-only secrets. Supabase publishable credentials are intended for browser use, but database access must be protected by correctly configured Supabase policies; those policies are not present in this repository.

## CKD API

The CKD service is a separate FastAPI process. The frontend reads `VITE_AI_SERVICE_URL` and posts screening requests to `/screen`; the service also exposes `/health`. No CKD API hosting provider, container definition, or production service manifest was verified. Configure the deployed frontend URL and service CORS policy for the actual environment before deployment.

## Chatbot API

The chatbot is a separate FastAPI process with `/health` and `/chat`. It requires a server-side `GEMINI_API_KEY`; it reads `GEMINI_MODEL` and `FRONTEND_ORIGIN` as well. Keep the provider key in the API host’s private environment configuration, not in Vite variables or source control. No chatbot deployment manifest was found. The frontend fallback URL is not evidence of deployment ownership or availability.

## LabVision assets

The browser model must be served with the frontend from these paths:

```text
public/models/blood-cell/model.json
public/models/blood-cell/group1-shard1of3.bin
public/models/blood-cell/group1-shard2of3.bin
public/models/blood-cell/group1-shard3of3.bin
```

No external model host or malaria API is required by the current frontend code.

## Supabase configuration not verified here

The frontend expects the project URL and publishable key. Auth redirect settings, schema, RPC functions, grants, RLS policies, and production configuration must be checked in the Supabase dashboard. Do not infer authorization guarantees from the frontend admin route.
