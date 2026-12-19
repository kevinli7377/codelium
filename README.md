# Codelium

Codelium turns a zipped codebase into an interactive dependency diagram, file and function summaries, and an AI-generated guide you can customize. [Watch the walkthrough](https://www.youtube.com/watch?v=cjdEjyUCjDs).

## Run Codelium locally

You’ll need Node.js 22, Python 3.10 or later, and an OpenAI API key with access to `gpt-4o-mini` and `gpt-4o`. Run the backend and frontend in separate terminals from the repository root.

**Backend**

```sh
cd backend
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
read -rs OPENAI_API_KEY
export OPENAI_API_KEY
python app.py
```

Paste your API key when `read` waits for input and press Enter. On Windows, use `py -m venv venv`, activate with `.\venv\Scripts\Activate.ps1`, and set `OPENAI_API_KEY` in that PowerShell session before running `python app.py`.

**Frontend**

```sh
cd frontend
nvm use  # If you manage Node.js with nvm
npm ci
npm run dev
```

Open `http://localhost:5173`. Try the included sample repository or upload your own ZIP. Once the analysis loads, use **Customize** to generate another tutorial.

The frontend uses `http://127.0.0.1:5000` by default. If you change the Flask port via `PORT`, set `VITE_API_BASE_URL` in `frontend/.env.local` to the new address. If you change the frontend origin, set `CODELIUM_CLIENT_ORIGINS` to that origin in the backend environment. Keep `OPENAI_API_KEY` in the backend environment. Analysis and tutorial generation send source excerpts and prompts to OpenAI, so use code you have permission to share. The local server uses the most recently analyzed repository for tutorial generation.

## Host the showcase

The showcase includes the description, screenshots, and walkthroughs. Use the local setup above for uploads and tutorial generation.

### Vercel

Set the project’s root directory to `frontend`. The checked-in `vercel.json` builds the showcase with `npm run build:showcase` and serves `dist` at the site root (`/`). Use the Vercel preview to check the walkthrough and local setup link before promoting the deployment and retiring the backend.

To preview it locally, run `npm run build:showcase` and `npm run preview -- --mode showcase` from `frontend`.

### GitHub Pages

To check the Pages build locally, run `npm run build:pages` and `npm run preview -- --mode pages` from `frontend`, then open `/codelium/` on the preview server. To publish, set the repository’s **Settings → Pages → Build and deployment → Source** to **GitHub Actions**, then run the **Deploy Codelium to GitHub Pages** workflow from the **Actions** tab.
