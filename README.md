# Al-Azhar Medical Lab

## Portfolio demo branch

Run `npm ci` and `npm run dev` without an environment file. Only the Vite frontend is needed. The original architecture and setup notes below describe the earlier full application.

- Choose Patient Sign In → Enter demo to explore a fictional patient and the admin dashboard. Registration opens the same sample profile. No credentials are required.
- Try booking as a guest or a sample patient. Only the service, date and time are selectable. Appointments and status changes live in this page's memory. Reload to reset.
- Lab AI switches between two read-only examples with illustrative percentages. The chat starts with scripted replies and offers optional on-device generation. Closing it clears messages. LabVision still runs the real TensorFlow.js model locally. Use only nonclinical sample images.
- The demo never connects to Supabase, Render or Gemini. Original Pexels imagery and Google Fonts still use external asset requests. Hosting logs may include ordinary request metadata.
- This branch does not alter existing accounts, data, database policies or deployments. Do not use it to accept real appointment requests.

### Multilingual local chat

Open **Ask us**. The assistant uses the browser language for the welcome and quick questions (English, French or Arabic). It follows the language of subsequent messages and supports explicit switches such as “Et en arabe ?”. Each bubble uses its own reading direction. Closing the chat clears the conversation, including the short context used for follow-ups.

- **Standard mode** works immediately. The guide in `src/chat/topics.ts` contains the project facts and short educational explanations in all three languages. A question like “How can I book?” followed by “Do I need an account?” opens the guest instructions. Some Algerian Arabic expressions are recognized. Language and intent detection use heuristics, so ambiguous and mixed-language messages may be misunderstood.
- **Optional local AI** adds generated answers to broader computing, data science and AI questions. Select **Try local AI** → **Load local AI**. The pinned [Liquid LFM2.5-350M Q4_0 GGUF](https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF/blob/657e078c94084481950a2d555a941481f715536b/LFM2.5-350M-Q4_0.gguf) runs in a dedicated Web Worker on the CPU via wllama (llama.cpp compiled to WebAssembly). The worker receives the current question and up to two recent technical exchanges for a follow-up. Lab facts, personal medical requests recognized by the filter and demo instructions stay on the guided path.
- **Privacy and resources.** Allow about 230 MB for the first load (219 MB for the model including the tokenizer, plus about 10 MB for the runtime and worker before compression), plus additional RAM for inference. Only opting in downloads the model from Hugging Face and its CDN. Those hosts see ordinary download metadata. The browser can cache and reuse the model on this device. Clearing site data or changing browser or preview domain may trigger another download. The site serves the runtime. Messages are kept in page memory, never in the model cache, URLs, analytics or backend requests. Once loaded, inference works offline while this tab stays open. Reopening the site offline is not guaranteed.
- **Limits.** Use fictional examples only. A small language model can be slow or inaccurate. The topic and output filters are best-effort safeguards, not clinical validation. This assistant cannot book real visits, interpret personal results or give medical advice. A failed download, missing browser capability or timeout returns to guided replies. A low-memory device can close the tab. To release the model, switch to scripted replies or close the chat.

The blood count and glucose examples draw on MedlinePlus guides to [complete blood counts](https://medlineplus.gov/lab-tests/complete-blood-count-cbc/) and [blood glucose tests](https://medlineplus.gov/lab-tests/blood-glucose-test/). These links are documentation only. The chat never fetches those pages.

#### Verification

Run `node --test tests/local-chat.test.mjs` with Node 24, then `npm run lint`, `npm run build` and `npm run preview`.

1. In a fresh browser profile, open the chat and ask “What is LabVision?”, “Tell me more” and “Et en arabe ?”. Check the direction of each bubble. No model request should appear.
2. Opt in and wait for local AI to become ready. Set the browser offline. Ask “What is an algorithm?”, “Give an example”, “Explique une base de données” and “ما هو الحاسوب؟”. Verify that messages produce no external requests.
3. Go back online. Close and reopen to check that the welcome and initial language return. Load the model again with the same browser and check for reuse of the cached GGUF file. Test cancellation during loading and generation. Block the download in a fresh profile to check retry and the multilingual fallback.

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
