# Simple AI Chat — Vercel Ready

A JavaScript-only chat app that runs on Vercel. The frontend is served from the root page and the chat requests are handled by a serverless function in [api/chat.js](api/chat.js).

## Setup

1. Get an API key from https://openrouter.ai/settings/keys
2. Add it to your Vercel project environment variables:

   ```
   OPENROUTER_API_KEY=your-key-here
   ```

3. Deploy to Vercel.

## Deploy to Vercel

Push this repository to GitHub and import it in Vercel. Add the environment variable below in the Vercel project settings:

```text
OPENROUTER_API_KEY=your-key-here
```

## Project structure

```text
simple_ai_backend/
├── api/
│   └── chat.js         # Vercel serverless API route
├── index.html          # Main page
├── static/
│   ├── script.js       # Frontend logic
│   └── style.css       # Styling
└── package.json        # Minimal Node project metadata
```

## How it works

- The browser sends chat messages to /api/chat.
- The Vercel serverless function adds your API key and forwards the request to OpenRouter.
- The reply is returned to the browser without exposing the key.

## Notes

- Never commit your API key to git or share it in chat — treat it like a password.
- For production, consider adding rate limiting and authentication.
