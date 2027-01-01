# Al-Azhar Medical Lab

## Portfolio demo branch

Run `npm ci` and `npm run dev` without an environment file. Only the Vite frontend is needed. The original architecture and setup notes below describe the earlier full application.

- Choose Patient Sign In → Enter demo to explore a fictional patient and the admin dashboard. Registration opens the same sample profile. No credentials are required.
- Try booking as a guest or a sample patient. Only the service, date and time are selectable. Appointments and status changes live in this page's memory. Reload to reset.
- Lab AI switches between two read-only examples with illustrative percentages. The chat starts with scripted replies and offers optional on-device generation. Closing it clears messages. LabVision still runs the real TensorFlow.js model locally. Use only nonclinical sample images.
- The demo never connects to Supabase, Render or Gemini. Original Pexels imagery and Google Fonts still use external asset requests. Hosting logs may include ordinary request metadata.
- This branch does not alter existing accounts, data, database policies or deployments. Do not use it to accept real appointment requests.

### Optional local chat

Open **Ask us** and choose **Try local AI** → **Load local AI**. Only that last click starts the worker and downloads the model. Standard replies still work during loading. Cancel, switch to scripted replies or close the chat to stop the worker. The page never calls the old chat service.

- Uses [SmolLM2-135M-Instruct, Q8](https://huggingface.co/onnx-community/SmolLM2-135M-Instruct-ONNX/tree/b8a5c0f183b78c55955a5364f610c36668b5e681) in a dedicated Web Worker via Transformers.js and WebAssembly on the CPU. Allow about 170 MB for weights, tokenizer and runtime, plus extra memory during inference. The model and tokenizer come from Hugging Face and its CDN, which receive ordinary download metadata. The runtime is served by this site. Browser caching depends on storage availability.
- The guide matches short English questions to public facts about the demo. The model paraphrases one fact at a time. The app checks vocabulary and required details, falling back to the fact when needed. A limited safety filter redirects clinical questions. Use fictional, nonclinical examples only. This small model can make mistakes.
- Messages stay in memory and are never added to download requests or the model cache. Questions are independent. A failed download, unsupported runtime or stalled generation returns to scripted replies. A tab running out of memory may still be closed by its browser.

#### Verification

Run `node --test tests/local-chat.test.mjs` with Node 24, then `npm run lint`, `npm run build` and `npm run preview`. In a fresh browser profile, verify that no model downloads until consent. After loading, go offline and ask “Where are you located?” and “What is LabVision?”. Close and reopen to verify reset. Block the model download in a fresh profile to check fallback and retry.

## Original application

A laboratory website for Cherchell, Algeria, with appointment booking, patient and admin dashboards, and three educational AI features.

[Website](https://al-azhar-medical-lab.vercel.app/) · [Architecture](docs/ARCHITECTURE.md) · [Local setup](docs/SETUP.md) · [Deployment](docs/DEPLOYMENT.md)

## How the application works

The React and TypeScript frontend uses Supabase for authentication and appointments. The AI features use different execution paths.

| Feature | Implementation | Where it runs |
| --- | --- | --- |
| CKD screening demo | A scikit-learn pipeline imputes missing values, encodes categories and applies a Random Forest trained on the UCI chronic kidney disease dataset. | [FastAPI service](ai-service/app.py) at `POST /screen` |
| LabVision | TensorFlow.js loads the blood-cell model and classifies a single cell image as parasitized or uninfected. | [Browser](src/lib/bloodCellClassifier.ts) |
| Laboratory assistant | A FastAPI endpoint handles lab questions through Gemini and keeps the provider key on the server. | [Chat service](chatbot-service/app.py) at `POST /chat` |

These are educational demonstrations. They have not been clinically validated and should not be used for diagnosis or treatment. Use simulated inputs and sample images. The website and the two Python services are deployed separately, so the live website may not offer every demo.

## Run locally

Use Node.js 22.12+ and npm. From the repository root in PowerShell, run

```powershell
npm ci
Copy-Item .env.example .env.local
```

Configure Supabase and the service URLs in `.env.local` before starting the frontend with `npm run dev`. Keep Gemini credentials in the chatbot service environment. See [setup instructions](docs/SETUP.md) for the Python environments and dependencies. The repository does not include a complete Supabase database setup.

## Engineering notes

- [Training pipeline](ai-service/train_model.py) and [model documentation](docs/ML_MODELS.md)
- [Dataset sources and limitations](docs/DATASETS.md)
- [Project retrospective](docs/PROJECT_RETROSPECTIVE.md)

## Laboratory Contact Information

* **Address:** Rue Frères Saadoun, Cherchell, Algeria, 42002
* **Phone:** 0671 33 33 71
* **WhatsApp:** +213 671 33 33 71
* **Email:** labmabizari@gmail.com
* **Hours:** Always open

The website intentionally avoids presenting unverified statistics, certifications, or medical claims. Additional laboratory services can be updated as the laboratory provides confirmed information.

## License

This project is a custom website project for Al-Azhar Medical Lab.
