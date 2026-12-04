# PhytoSense Tamil Farmer AI — complete starter project

A bilingual English/Tamil, mobile-first plant-health assistant. The website is hosted on GitHub Pages. A Cloudflare Worker securely connects it to NVIDIA's API. **No Render server is used.**

## Included
- Full bilingual UI (language selection persists in the browser)
- Camera capture and gallery image selection
- Image resize/compression before upload
- AI leaf-image analysis and farming Q&A
- Cloudflare Worker backend; NVIDIA key stays server-side
- PWA manifest, app icon, and offline caching of the website shell

## Important limitations
- The AI output is an image-based suggestion, not a laboratory-confirmed diagnosis.
- Image analysis requires internet and a NVIDIA vision model enabled for your API account.
- The offline cache stores the website shell only. AI analysis does not work offline.
- This project does not contain a custom-trained crop disease classifier, verified regional disease database, weather feed, GPS-based advisory, or insect-sound classifier.
- Confirm model availability in your NVIDIA API Catalog. The default model ID may need to be changed to a vision model available to your account.

## Part A — Upload the website to GitHub (Android)
1. Download and extract the ZIP on your phone.
2. Open your repository: `https://github.com/tamilselvan391396-prog/PhytoSense-Ai-tamV.2`
3. If GitHub says the repository is empty, tap **Add file → Upload files**.
4. Upload the contents of the `PhytoSense_Tamil_Farmer_AI_Complete` folder. Upload `index.html`, `styles.css`, `app.js`, `config.js`, `sw.js`, `manifest.webmanifest`, `README.md`, and the `icons` folder. Do not upload the outer ZIP itself.
5. Commit the files to the `main` branch.
6. In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
7. Wait for the Pages deployment. Your site address should be:
   `https://tamilselvan391396-prog.github.io/PhytoSense-Ai-tamV.2/`

## Part B — Create the NVIDIA API key
1. Sign in at `https://build.nvidia.com/`.
2. Open your account/API key settings and create an API key.
3. Keep it private. Do not paste it into `config.js`, GitHub, screenshots, or public messages.
4. In the NVIDIA API Catalog, choose a model that explicitly supports image/vision input and copy its exact model ID.

## Part C — Deploy the secure Cloudflare Worker
1. Create/sign in to a Cloudflare account at `https://dash.cloudflare.com/`.
2. Open **Workers & Pages → Create → Worker** and create a Worker named `phytosense-tamil-farmer-ai`.
3. Open the Worker editor. Replace its code with the full contents of `worker/worker.js`, then Deploy.
4. In Worker **Settings → Variables and Secrets**, add:
   - Secret: `NVIDIA_API_KEY` = your NVIDIA API key.
   - Variable: `NVIDIA_MODEL` = exact vision model ID from NVIDIA's catalog.
   - Variable: `NVIDIA_BASE_URL` = `https://integrate.api.nvidia.com/v1`
   - Variable: `CORS_ORIGIN` = `https://tamilselvan391396-prog.github.io`
5. Save and redeploy if Cloudflare asks.
6. Copy the Worker URL, for example `https://phytosense-tamil-farmer-ai.YOUR-SUBDOMAIN.workers.dev`.

Alternative CLI deployment: from this `worker` directory, install Wrangler and run `npx wrangler deploy`. Add the key with `npx wrangler secret put NVIDIA_API_KEY`. Set the other variables in `wrangler.toml` before deployment.

## Part D — Connect the website to the Worker
1. Open `config.js` in your GitHub repository.
2. Replace `PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE` with your real Worker URL.
3. Commit the change.
4. Open the website, refresh it, select Tamil or English, and test with a clear leaf photo.

## Quick tests
- Open the Worker URL in a browser. It should return a small JSON status message.
- Test the website over HTTPS. Camera access requires a secure context; GitHub Pages is HTTPS.
- If the site reports a CORS error, confirm `CORS_ORIGIN` is exactly `https://tamilselvan391396-prog.github.io` (no repository path and no trailing slash).
- If NVIDIA returns a model error, set `NVIDIA_MODEL` to an available vision model from your NVIDIA API Catalog.

## Safety and privacy
Photos are sent from the browser to your Cloudflare Worker and then to NVIDIA for inference. Do not upload identifiable people, private documents, or sensitive images. Review the service providers' current data policies before using this with farmers at scale.
