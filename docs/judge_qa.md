# 🧑‍⚖️ GitChat – Anticipated Judge Questions & Answers

---

### Q1: "How is this different from just using ChatGPT with a pasted code file?"

**Answer:**
ChatGPT has a token limit (about 8K-128K tokens). A real repo has thousands of files. We use **RAG (Retrieval-Augmented Generation)** – we break the entire codebase into chunks, embed them in a vector database, and only retrieve the **most relevant** chunks for each question. This means:
- We can handle repos of any size
- The AI answers based on **actual code**, not guesses
- It's scalable – adding a new repo takes seconds

---

### Q2: "What happens with very large repositories?"

**Answer:**
We handle this with:
- **Shallow cloning** (`depth=1`) – only latest commit, much faster
- **File filtering** – we skip non-source files (images, binaries, node_modules)
- **File size cap** – files over 100KB are skipped (usually generated/minified)
- **Chunking** – each file is split into ~800-token overlapping chunks
- The FAISS index is extremely fast for retrieval even with thousands of chunks

---

### Q3: "How accurate are the AI responses?"

**Answer:**
By using RAG, accuracy is significantly higher than a vanilla LLM because:
- The AI sees **actual code** from the repo, not just general knowledge
- We show relevance scores for each retrieved chunk
- The system prompt instructs the AI to cite specific files
- For scaling insights, we explicitly ask the AI to infer production patterns

---

### Q4: "Why FAISS instead of a cloud vector database?"

**Answer:**
For this hackathon MVP, FAISS is perfect because:
- **Zero cost** – no cloud service needed
- **Zero latency** – runs locally, sub-millisecond search
- **Proven at scale** – Facebook uses it for billion-vector search
- In production, we could swap to Pinecone, Weaviate, or pgvector

---

### Q5: "Can this work with private repos?"

**Answer:**
Yes! We'd need to add GitHub personal access token (PAT) authentication. The architecture supports it – we'd just add the token to the `git clone` command. For the hackathon, we focused on public repos.

---

### Q6: "What's the 'Explain Real-World Scaling' feature?"

**Answer:**
This is our **differentiator**. When a user asks about performance or scaling, our system prompt explicitly instructs the AI to:
1. Analyze the code patterns it found
2. Explain how production systems handle this at scale
3. Use concrete examples (distributed counters for likes, Redis caching, message queues)

So even if a student project uses `likes = likes + 1`, GitChat explains **why** this fails at 10M users and **how** Instagram actually solves it with distributed counters, sharding, and eventual consistency.

---

### Q7: "What's the tech stack and why?"

**Answer:**
| Layer | Tech | Why |
|-------|------|-----|
| Frontend | React + Vite + Tailwind | Fast, modern, beginner-friendly |
| Backend | Python FastAPI | Async, fast, auto-generates API docs |
| AI | OpenAI GPT-4o-mini + Embeddings | Best quality/cost ratio |
| Vector DB | FAISS | Free, fast, proven |
| Database | SQLite + SQLAlchemy | Simple to start, swap to PostgreSQL with one config change |

---

### Q8: "How would you scale this for production?"

**Answer:**
1. **Database**: Switch from SQLite to PostgreSQL (just change `DATABASE_URL`)
2. **Vector DB**: Migrate FAISS to a managed service like Pinecone
3. **Queue**: Add Redis + Celery for async repo processing
4. **Caching**: Cache frequent queries + embeddings
5. **CDN**: Put the React frontend behind Cloudflare
6. **Auth**: Add GitHub OAuth for private repos
7. **Rate limiting**: Add per-user API rate limits

---

### Q9: "What was the hardest part to build?"

**Answer:**
The **code chunking + embedding pipeline**. Getting the chunk size right (too small = loses context, too big = too many tokens), handling different file types, filtering out non-source files, and making FAISS work with cosine similarity instead of L2 distance. We also had to carefully engineer the system prompt to get structured, useful responses instead of generic advice.

---

### Q10: "What would you add next?"

**Answer:**
1. **Streaming responses** – show AI typing in real-time (SSE/WebSocket)
2. **Multi-repo chat** – compare patterns across repos
3. **Code diagram generation** – auto-generate architecture diagrams
4. **GitHub OAuth** – support private repos
5. **Team collaboration** – shared chat sessions
