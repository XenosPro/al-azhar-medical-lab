# Al-Azhar Medical Lab

## Portfolio demo branch

Run `npm ci` and `npm run dev` without an environment file. Only the Vite frontend is needed. The original architecture and setup notes below describe the earlier full application.

- Choose Patient Sign In → Enter demo to explore a fictional patient and the admin dashboard. Registration opens the same sample profile. No credentials are required.
- Try booking as a guest or a sample patient. Only the service, date and time are selectable. Appointments and status changes live in this page's memory. Reload to reset.
- Lab AI switches between two read-only examples with illustrative percentages. The chat starts with guided replies and offers optional Cloudflare Workers AI explanations. Closing it clears messages. LabVision still runs the real TensorFlow.js model locally. Use only nonclinical sample images.
- The demo never connects to Supabase, Render or Gemini. Original Pexels imagery and Google Fonts still use external asset requests. Hosting logs may include ordinary request metadata.
- The branch uses a dedicated preview Worker and leaves the production app and database alone. Do not use it to accept real appointment requests.

### Multilingual hybrid chat

Open **Ask us**. The assistant uses the browser language for the welcome and quick questions (English, French or Arabic). It follows the language of subsequent messages and supports explicit switches such as “Et en arabe ?”. Each bubble uses its own reading direction. Closing the chat clears the conversation, including the short context used for follow-ups.

- **Standard mode** works immediately. The guide in `src/chat/topics.ts` contains the project facts and short educational explanations in all three languages. A question like “How can I book?” followed by “Do I need an account?” opens the guest instructions. Some Algerian Arabic expressions are recognized. Language and intent detection use heuristics, so ambiguous and mixed-language messages may be misunderstood.
- **Optional cloud AI** is enabled per session through **Try cloud AI** → **Enable AI**. No AI model is downloaded to the browser. The browser recognizes a set of computing topics and follow-up requests in English, French and Arabic. For example, “Compare a CPU and a GPU” sends only the labels `en`, `cpu`, `gpu` and `compare`. The Worker uses Mistral Small 3.1 through Workers AI to generate an explanation from these labels. Wording and details outside the supported topics may be lost.
- **Privacy.** The browser keeps the conversation in page memory and clears it on close. It never sends free text, prior messages or lab records to the Worker. Cloudflare receives the selected labels and ordinary network metadata including the IP address. Guided replies, recognized medical questions and personal details remain local. Filters are imperfect. Use fictional examples only.
- **Failure handling.** A timeout, network error, rate limit or AI service failure restores guided mode. Closing the chat or switching off AI aborts pending fetches. Invalid replies are discarded. This demo cannot book real visits, interpret results or give medical advice.

#### Preview Worker

The standalone module in `cloudflare/worker.js` runs at `al-azhar-chat-preview.anisabdess01.workers.dev/chat`. Its native bindings and disabled observability are declared in `cloudflare/wrangler.jsonc`. For a manual update from an authenticated Cloudflare CLI, use `npx wrangler deploy --config cloudflare/wrangler.jsonc`. A GitHub push updates the frontend independently. When editing in the dashboard, check both AI and LIMITER bindings on the active version after every deployment. The Worker falls back to an unavailable response if either binding is missing. No Cloudflare API key belongs in the frontend.

Only the exact Vercel branch origin is allowed by the browser policy. Local development and other preview domains fall back to guided replies. Origin checks do not authenticate callers. The Worker validates fixed labels, accepts no custom prompts, and uses a shared rate limit of 12 calls per minute per Cloudflare location. This limits bursts without creating visitor profiles and does not guarantee a daily usage cap. Review the allowed origin before promoting to production.

The blood count and glucose examples draw on MedlinePlus guides to [complete blood counts](https://medlineplus.gov/lab-tests/complete-blood-count-cbc/) and [blood glucose tests](https://medlineplus.gov/lab-tests/blood-glucose-test/). These links are documentation only. The chat never fetches those pages.

#### Verification

Run `node --test tests/*.test.mjs` on Node 24, then `npm run lint` and `npm run build`.

1. Open the branch preview and ask “What is LabVision?” or “Comment prendre rendez-vous ?”. No AI request should appear.
2. Enable cloud AI and ask “Compare a CPU and a GPU”, “Give an example”, “Explique une base de données” or “ما هي الخوارزمية؟”. Check the request body contains only labels. Lab questions still work locally.
3. Close the chat during generation, reopen it and check that guided mode returns. Block the Worker request to verify the fallback and retry controls.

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
