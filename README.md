# BlueMind AI

A beginner-friendly Gemini AI chat app with a blue-and-white interface. It is built for Vercel and keeps your Gemini API key on the server.

## Features

- Gemini-powered chat
- Roman Urdu, Urdu, and English responses
- Conversation context during the current browser session
- Responsive blue-and-white UI
- API key stays in a Vercel environment variable
- Basic input validation and friendly error messages

## Deploy to Vercel

1. Create a new GitHub repository named `bluemind-ai`.
2. Upload all files and folders from this project. Keep the `api` folder at the project root.
3. In Vercel, choose **Add New → Project**, import your GitHub repository, and deploy.
4. Open the Vercel project **Settings → Environment Variables**.
5. Add:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** your Gemini API key from Google AI Studio
   - **Environments:** Production, Preview, and Development (or at least the one you are deploying).
6. Save the variable, then go to **Deployments** and redeploy the latest deployment. Environment variable changes apply to new deployments.
7. Open the deployed website and send a test message.

## Important security notes

- Never put your API key in `index.html`, `app.js`, or any file committed to GitHub.
- Never name the variable `VITE_GEMINI_API_KEY` or expose it with a `NEXT_PUBLIC_` prefix.
- The browser calls `/api/chat`; the Vercel serverless function reads `process.env.GEMINI_API_KEY`.
- Do not share screenshots or logs that reveal your API key.

## Optional: run locally

You need Node.js 22+ and a Vercel account/CLI.

```bash
npm install
npx vercel dev
```

For local testing, create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=put_your_key_here
```

Do not upload `.env.local` to GitHub. It is ignored by the standard Vercel workflow only if you keep it local; delete it before sharing the project.

## Troubleshooting

- **GEMINI_API_KEY is missing:** add the variable in Vercel and redeploy.
- **Gemini rejected the key:** check that the key is correct, active, and belongs to a project with Gemini API access.
- **Request limit reached:** wait and try again; API quotas depend on your Google AI Studio project and model availability.
- **Model not found / unavailable:** check the model ID and availability for your API key in Google AI Studio. The model is configured in `api/chat.js` as `gemini-3.8-flash`.

The project code is prepared for Vercel, but successful live AI responses still depend on your API key, account quota, and the model access enabled for your Google project.
