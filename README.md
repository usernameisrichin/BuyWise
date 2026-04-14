# BuyWise — AI-Powered Product Assistant

> A React Native mobile application (bare workflow) built on Retrieval-Augmented Generation (RAG) that lets users search, compare, and discover products through natural language — powered by **Gemma**.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
  - [On-Device Mode](#1-on-device-mode-gemma-e2b)
  - [Local LLM Mode](#2-local-llm-mode-ollama--gemma)
  - [Cloud LLM Mode](#3-cloud-llm-mode-gemma-via-api)
- [RAG Design](#rag-design)
- [Query Control](#query-control)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Usage](#usage)
- [Future Improvements](#future-improvements)
- [Important Notes](#important-notes)

---

## Overview

**BuyWise** is a mobile-first, AI-powered product assistant that answers natural language queries about products using a RAG pipeline built on a local JSON dataset. The assistant is intentionally scoped to product-related queries only — it will not answer off-topic questions.

The project is built as a **React Native bare workflow** using the React Native CLI, giving full access to native Android and iOS modules without any managed runtime layer.

The app supports three AI deployment architectures:

| Mode | LLM Runtime | Internet Required |
|------|-------------|-------------------|
| On-Device | Gemma e2b (bundled) | No |
| Local | Gemma via Ollama | No (LAN only) |
| Cloud | Gemma via backend API | Yes |

---

## Key Features

- **Natural language product search** — ask questions the way you think them
- **RAG pipeline** — retrieves relevant products from a local dataset before querying the LLM
- **Strict query filtering** — non-product queries are blocked with a clear message
- **Multi-LLM support** — switch between on-device, local (Ollama), or cloud Gemma
- **Offline AI capability** — fully functional without internet in on-device mode
- **Bare workflow** — full native access for both Android and iOS
- **Modular architecture** — services are decoupled and easy to extend

---

## Tech Stack

### Frontend
- [React Native](https://reactnative.dev/) — bare workflow (React Native CLI)
- Native modules: `android/` and `ios/` folders included

### Backend *(Cloud mode only)*
- Node.js (Express) **or** FastAPI (Python)

### AI / LLM
- [Gemma](https://ai.google.dev/gemma) — primary language model
- [Ollama](https://ollama.com/) — local LLM runtime
- Gemma e2b — on-device model (experimental)
- Custom JavaScript RAG pipeline

---

## Architecture

BuyWise supports three deployment architectures. Select the one that fits your use case.

---

### 1. On-Device Mode (Gemma e2b)

The Gemma e2b model is packaged inside the app binary and runs entirely on the device — no server, no internet.

```
User Query
    │
    ▼
React Native App
    │
    ▼
QueryClassifier  ──── Non-product query? ──→  "I can only help with product queries."
    │ (product query)
    ▼
RAG Pipeline (local JSON dataset)
    │  (top-K relevant products)
    ▼
Gemma e2b (on-device inference)
    │
    ▼
Response rendered in Chat UI
```

**Key characteristics:**
- No internet required — works fully offline
- Maximum privacy — data never leaves the device
- Limited by device RAM and CPU/NPU performance
- Model size constraints apply (e2b is a smaller variant)

---

### 2. Local LLM Mode (Ollama + Gemma)

Gemma runs locally on your development machine via Ollama. The React Native app communicates over the local network.

**Option A — Direct (simple, development only):**
```
React Native → RAG (on device) → Ollama (local machine)
```

**Option B — Via Backend (recommended):**
```
React Native → Backend Server → RAG → Ollama
```

> **Why Option B is better:**
> - **Performance:** RAG computation stays on the server, keeping the app lightweight
> - **Scalability:** Backend can cache results, manage request queuing, and handle concurrent users
> - **Cleaner architecture:** Separates concerns — the app focuses on UI, the backend owns AI logic
> - **Easier to swap models:** Change the LLM in one place without touching the app

---

### 3. Cloud LLM Mode (Gemma via API)

The production-ready architecture. A backend server handles RAG and forwards requests to the Gemma cloud API.

```
User Query
    │
    ▼
React Native App
    │  (query only — no API keys in app)
    ▼
Backend Server
    │
    ├── RAG Pipeline (retrieves relevant products)
    │
    └── Gemma Cloud API
            │
            ▼
       LLM Response
            │
            ▼
    React Native App
            │
            ▼
     Chat UI Response
```

**Why a backend is required:**
- **Security:** API keys must never be embedded in a mobile app binary (reversible)
- **Scalability:** Rate limiting, caching, and load balancing happen server-side
- **RAG ownership:** In production, retrieval logic (and potentially a vector DB) lives on the server

---

## RAG Design

The RAG (Retrieval-Augmented Generation) pipeline prevents hallucination by grounding LLM responses in real product data.

```
Query
  │
  ▼
Tokenize & normalize
  │
  ▼
Keyword scoring against product fields:
  name · category · brand · description · tags
  │
  ▼
Rank by relevance score
  │
  ▼
Select top-K results (default: 3)
  │
  ▼
Serialize products into context string
  │
  ▼
Inject into LLM prompt
```

**Dataset format (JSON):**

```json
{
  "id": "1",
  "name": "Wireless Bluetooth Headphones",
  "category": "Electronics",
  "price": 79.99,
  "brand": "SoundMax",
  "rating": 4.5,
  "description": "Premium wireless headphones with active noise cancellation.",
  "tags": ["wireless", "bluetooth", "audio"]
}
```

---

## Query Control

BuyWise is a **product-only assistant**. The `QueryClassifier` blocks off-topic queries before they reach the RAG pipeline or LLM.

**Allowed query types:**
- Product search: *"Show me wireless headphones under $100"*
- Recommendations: *"What's the best running shoe?"*
- Comparisons: *"Compare SoundMax vs TechWear earbuds"*
- Pricing: *"What's the cheapest water bottle you have?"*

**All other queries** receive:

```
I can only help with product-related queries. Try asking me to search for
products, compare prices, or get recommendations!
```

---

## Project Structure

```
BuyWise/
├── android/                      # Android native project (Kotlin/Gradle)
├── ios/                          # iOS native project (Objective-C/Swift/Xcode)
│
├── App.js                        # Root component (SafeAreaView + StatusBar)
├── index.js                      # RN entry point (AppRegistry)
├── app.json                      # App name config
├── package.json
├── babel.config.js
├── metro.config.js
├── tsconfig.json
│
├── app/
│   ├── data/
│   │   └── products.json         # Local product dataset (add your Kaggle data here)
│   │
│   ├── services/
│   │   ├── ragService.js         # Retrieval pipeline & context builder
│   │   └── llmService.js         # LLM adapter (cloud / local / on-device)
│   │
│   ├── utils/
│   │   └── queryClassifier.js    # Product query filter
│   │
│   ├── components/
│   │   └── ChatBubble.js         # Reusable chat message component
│   │
│   └── screens/
│       └── ChatScreen.js         # Main chat interface
│
├── backend/                      # Optional backend (cloud/local mode)
│   └── README.md                 # Backend setup guide
│
└── __tests__/                    # Jest test suite
```

---

## Setup Instructions

### Prerequisites

- Node.js >= 18
- [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) (Android Studio + Xcode)
- A connected Android/iOS device or emulator

> Follow the official React Native CLI Quickstart guide for your OS at the link above before proceeding.

### 1. Clone & Install

```bash
git clone git@github.com:usernameisrichin/BuyWise.git
cd BuyWise
npm install
```

### 2. iOS — Install CocoaPods

```bash
cd ios
bundle install        # only once
bundle exec pod install
cd ..
```

### 3. Add the Product Dataset

Download an ecommerce product dataset from [Kaggle](https://www.kaggle.com/datasets?search=ecommerce+products) and convert it to the JSON format described in [RAG Design](#rag-design).

Place the file at:

```
app/data/products.json
```

### 4. Configure LLM Mode

Create a `.env` file in the project root:

```env
# Options: cloud | local | ondevice
LLM_MODE=cloud

# Cloud mode — your backend URL
CLOUD_API_URL=https://your-backend.example.com/api/chat

# Local mode — Ollama server URL (use LAN IP for physical devices)
OLLAMA_URL=http://localhost:11434/api/generate
```

> **Note:** For React Native bare workflow, use a library like [`react-native-dotenv`](https://github.com/goatandsheep/react-native-dotenv) or [`react-native-config`](https://github.com/luggit/react-native-config) to inject env vars.

### 5. Run the App

**Android:**
```bash
npx react-native run-android
```

**iOS:**
```bash
npx react-native run-ios
```

**Start Metro bundler manually (optional):**
```bash
npx react-native start
```

---

### Ollama Setup (Local Mode)

```bash
# Install Ollama
brew install ollama          # macOS
# or visit https://ollama.com for other platforms

# Pull the Gemma model
ollama pull gemma

# Start the Ollama server
ollama serve
```

> The server runs at `http://localhost:11434` by default.
> On a physical device, replace `localhost` with your machine's LAN IP address.

---

### Backend Setup (Cloud Mode)

1. Create a backend server (Node.js/Express or FastAPI)
2. Implement `POST /api/chat` — receive `{ prompt }`, call Gemma API, return `{ response }`
3. Store your Gemma API key as a server-side environment variable (never in the app)
4. Deploy to Railway, Render, Fly.io, or any cloud provider
5. Set `CLOUD_API_URL` to your deployed URL

---

## Usage

1. Launch the app on your device or emulator
2. Type a product-related query in the chat input:
   - *"Find me headphones under $100"*
   - *"What's the best-rated product?"*
   - *"Compare SoundMax and TechWear"*
3. The system:
   - Classifies the query (product-only filter)
   - Retrieves relevant products via RAG
   - Sends context + query to Gemma
   - Displays the structured response
4. Non-product queries are gracefully rejected

---

## Future Improvements

- **Vector search** — replace keyword scoring with embedding-based semantic search (e.g., via a local embeddings model or Supabase pgvector)
- **Better ranking** — BM25, TF-IDF, or a reranker model
- **Personalization** — track user preferences and tailor recommendations
- **Real-time product APIs** — connect to live inventory / pricing APIs
- **Multi-turn conversation** — maintain context across messages
- **Voice input** — integrate speech-to-text for hands-free querying
- **Product images** — display product images in responses
- **Navigation** — add React Navigation for multi-screen experience

---

## Important Notes

- **Bare workflow** — this project includes full `android/` and `ios/` native folders; no Expo managed runtime
- **Gemma is the primary LLM** used across all three deployment modes
- **On-device AI is experimental** — performance depends heavily on device hardware; not recommended for production
- **Ollama is ideal for local development** — fast iteration without API costs
- **Cloud mode is recommended for production** — provides scalability, security, and reliability
- **Frontend RAG is suitable only for small datasets** (a few thousand products); for larger catalogs, move RAG to the backend with a proper vector database
- **API keys must never be hardcoded** in the React Native app — always use a backend proxy in cloud mode

---

> Built with React Native (bare workflow) · Powered by Gemma · RAG-first architecture
