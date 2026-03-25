# 🎬 GitChat – Demo Walkthrough Script

Follow these steps during the live demo:

---

## Step 1: Show the Landing Page (15 sec)

1. Open `http://localhost:5173`
2. Point out the hero section: "Chat Your Way Into Production-Ready Code"
3. Highlight the feature cards (RAG-Powered AI, Real-World Scaling, etc.)

**Say:** "This is GitChat. It lets you import any GitHub repo and have an AI-powered conversation with the codebase."

---

## Step 2: Import a Repository (20 sec)

1. Click **"Import a Repository"**
2. Paste URL: `https://github.com/expressjs/express`
3. Click **Import**
4. Show the sidebar updating with status: cloning → indexing → ready

**Say:** "We paste a GitHub URL and our backend clones the repo, breaks the code into chunks, creates vector embeddings, and builds a FAISS search index. All in about 30 seconds."

---

## Step 3: Ask a Basic Question (30 sec)

1. Click the repo in the sidebar to open the chat
2. Ask: **"How is this project structured?"**
3. Wait for the response
4. Point out: explanation, actual code snippets, markdown formatting

**Say:** "I asked about the project structure. Notice how it shows the actual code from the repo with syntax highlighting, not generic advice."

---

## Step 4: Ask About Scaling (30 sec) ⭐ KEY DEMO

1. Ask: **"How does this repo handle high traffic likes?"**
2. Wait for the AI response
3. Point out the "Real-World Scaling" section

**Say:** "This is our standout feature. Even though Express doesn't have a likes system, the AI analyzed the code patterns and explained how production systems handle this at scale – distributed counters, traffic splitting, eventual consistency. We bridge the gap between code and production reality."

---

## Step 5: Show Chat History (15 sec)

1. Scroll through the conversation
2. Refresh the page – history is preserved

**Say:** "All conversations are saved to the database and persist across sessions."

---

## Step 6: Close (10 sec)

**Say:** "GitChat – turning any GitHub repo into a learning experience and a production-grade code review. Built with React, FastAPI, OpenAI, and FAISS. Thank you!"
