# 🚀 GitChat – Chat Your Way Into Production-Ready Code

An AI-powered web application where you can **import any GitHub repository** and **chat with the codebase** to understand architecture, get real code snippets, and learn production-level scaling patterns.

![Tech Stack](https://img.shields.io/badge/React-19-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green) ![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-purple) ![FAISS](https://img.shields.io/badge/FAISS-Vector_Search-orange)

---

## ✨ Features

- **Import Any Repo** – Paste a GitHub URL, and we clone, chunk, embed, and index the entire codebase
- **AI-Powered Chat** – Ask questions in plain English and get real code from the repo
- **RAG Pipeline** – Retrieval-Augmented Generation ensures answers are grounded in actual code
- **Syntax Highlighting** – Beautiful code blocks with language-aware highlighting
- **Real-World Scaling Insights** – Even if the repo doesn't implement it, learn how production systems would handle it
- **Chat History** – Conversations persist across sessions
- **Dark Mode UI** – Premium glassmorphism design with smooth animations

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────────────────────────┐
│   React + Vite   │────▶│          FastAPI Backend             │
│   Tailwind CSS   │ API │                                     │
│   (Port 5173)    │◀────│  ┌─────────┐  ┌──────────┐        │
└─────────────────┘     │  │ Git Clone│  │ Chunking │        │
                        │  └────┬────┘  └─────┬────┘        │
                        │       ▼              ▼              │
                        │  ┌─────────┐  ┌──────────┐        │
                        │  │ SQLite  │  │  OpenAI   │        │
                        │  │   DB    │  │ Embeddings│        │
                        │  └─────────┘  └─────┬────┘        │
                        │                      ▼              │
                        │               ┌──────────┐         │
                        │               │  FAISS   │         │
                        │               │  Index   │         │
                        │               └─────┬────┘         │
                        │                      ▼              │
                        │               ┌──────────┐         │
                        │               │ GPT-4o   │         │
                        │               │  mini    │         │
                        │               └──────────┘         │
                        └─────────────────────────────────────┘
```

---

## 📁 Folder Structure

```
GitChat/
├── backend/                  # Python FastAPI backend
│   ├── main.py               # App entry point
│   ├── config.py             # Environment config
│   ├── database.py           # SQLAlchemy async setup
│   ├── models.py             # ORM models (Repository, ChatMessage)
│   ├── requirements.txt      # Python dependencies
│   ├── .env                  # Your API keys (not committed)
│   ├── .env.example          # Template for .env
│   ├── routes/
│   │   ├── repo_routes.py    # POST /upload-repo, GET /repos
│   │   ├── chat_routes.py    # POST /ask-question
│   │   └── history_routes.py # GET /get-history/:repoId
│   └── services/
│       ├── repo_service.py   # Clone, chunk, embed, FAISS index
│       └── chat_service.py   # RAG pipeline + OpenAI chat
├── src/                      # React frontend
│   ├── main.tsx              # App entry with BrowserRouter
│   ├── App.tsx               # Root layout + routing
│   ├── index.css             # Tailwind + design system
│   ├── lib/
│   │   └── api.ts            # Typed Axios API client
│   ├── components/
│   │   ├── Sidebar.tsx       # Repo list + navigation
│   │   ├── RepoInput.tsx     # Import modal
│   │   ├── ChatMessage.tsx   # Message bubble w/ markdown
│   │   └── ChatInput.tsx     # Text input + send button
│   └── pages/
│       ├── LandingPage.tsx   # Hero + features
│       └── ChatPage.tsx      # Full chat interface
├── docs/                     # Presentation materials
│   ├── pitch_script.md       # 2-min pitch for judges
│   ├── demo_script.md        # Live demo walkthrough
│   └── judge_qa.md           # Q&A prep
├── index.html
├── vite.config.ts
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (18+)
- **Python** (3.10+)
- **Git** (installed and in PATH)
- **OpenAI API Key** ([get one here](https://platform.openai.com/api-keys))

### 1. Backend Setup

```bash
cd backend

# Create a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Set your API key
# Edit backend/.env and replace sk-your-key-here with your real key

# Start the server
uvicorn main:app --reload --port 8000
```

The API is now running at `http://localhost:8000`.
Visit `http://localhost:8000/docs` for the interactive Swagger UI.

### 2. Frontend Setup

```bash
# From the project root (GitChat/)
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/upload-repo` | Import a GitHub repo `{"url": "..."}` |
| `GET` | `/api/repos` | List all imported repos |
| `GET` | `/api/repos/:id` | Get a single repo |
| `POST` | `/api/ask-question` | Ask AI a question `{"repo_id": "...", "question": "..."}` |
| `GET` | `/api/get-history/:id` | Get chat history for a repo |

---

## 💡 Special Feature: Explain Real-World Scaling

Ask questions like:
- *"How does this repo handle high traffic likes?"*
- *"What scaling patterns does this project use?"*

Even if the repo doesn't explicitly implement production patterns, the AI will:
- Identify relevant code patterns
- Explain real-world approaches (distributed counters, caching, message queues)
- Use concrete examples like Instagram's likes system

---

## 🧪 Testing with Postman

1. **Import repo:**
   ```
   POST http://localhost:8000/api/upload-repo
   Body: { "url": "https://github.com/expressjs/express" }
   ```

2. **Wait for status = ready**, then:
   ```
   POST http://localhost:8000/api/ask-question
   Body: { "repo_id": "<id-from-step-1>", "question": "How is routing implemented?" }
   ```

3. **Get history:**
   ```
   GET http://localhost:8000/api/get-history/<repo-id>
   ```

---

## 🛠️ Common Issues

| Issue | Fix |
|-------|-----|
| `ModuleNotFoundError` | Make sure you activated the venv and ran `pip install -r requirements.txt` |
| `openai.AuthenticationError` | Set a valid `OPENAI_API_KEY` in `backend/.env` |
| `git clone fails` | Ensure `git` is installed and in your system PATH |
| Frontend shows CORS error | Make sure the backend is running on port 8000 |
| Repo stuck on "indexing" | Check the backend terminal for error messages |

---

## 📜 License

MIT – Built for Hackathon 2026 🏆
