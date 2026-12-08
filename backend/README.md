# Leonida Phone AI backend

This service powers online character conversations and AI-assisted phone calls. The Android APK never contains the OpenAI API key.

## Deploy from a phone

1. Create an OpenAI API key in the OpenAI developer platform. API usage is billed separately from a ChatGPT subscription.
2. Sign in to Render and create a new Blueprint using this GitHub repository and the `v2-development` branch. Render reads the root `render.yaml`.
3. In the Render service environment settings, add:
   - `OPENAI_API_KEY`: your private API key (keep it secret).
   - `APP_ACCESS_CODE`: a new long random code that you can share with friends who use the app.
   - `OPENAI_MODEL`: optional; defaults to `gpt-4.1-mini`.
4. Deploy the service and copy its HTTPS address, for example `https://your-service.onrender.com`.
5. Open Leonida Phone → Settings → Online Character AI. Enter the HTTPS address and the app access code, save, then test the connection.

## Security notes

- Never put the OpenAI API key in the APK, GitHub source, or the phone's AI settings.
- Only the server receives the API key. The app receives a separate access code.
- Anyone with the service URL and access code can use the AI service, and their usage is charged to the OpenAI account configured on the server. Share the access code only with people you trust.
- The service limits request volume and message length. WAiNK vehicle recognition uses the same private server and OpenAI API key; it sends one compressed camera image to `/api/vehicle-identify` and returns an estimated make/model. Recognition can be uncertain, and the security profile shown in the app is fictional. Render's free service may sleep when idle, so the first request after a quiet period can take longer.
- Character conversations use OpenAI Conversations for continuity. If a user clears app data, that device's saved conversation IDs are lost.

## Local run

From the `backend` directory, install dependencies with `npm install`, set `OPENAI_API_KEY` and `APP_ACCESS_CODE`, then run `npm start`.
