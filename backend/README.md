# BuyWise Backend (Optional)

This directory is a placeholder for the optional backend service used in **Cloud mode**.

## Responsibility

- Receive query + RAG context from the React Native app
- Forward to Gemma cloud API with your API key (kept secret server-side)
- Return the LLM response to the app

## Recommended Stack

- **Node.js** (Express) or **FastAPI** (Python)
- Deploy on Railway, Render, or any cloud provider

## Example Endpoint

```
POST /api/chat
Body: { "prompt": "<full prompt with context>" }
Response: { "response": "<LLM answer>" }
```

> See the main README for full setup instructions.
