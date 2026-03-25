/**
 * api.ts – Typed API client for the GitChat backend.
 * 
 * Uses Axios with the Vite dev proxy (requests to /api/* go to localhost:8000).
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Types ──────────────────────────────────────────────

export interface Repo {
  id: string;
  url: string;
  name: string;
  status: 'cloning' | 'indexing' | 'ready' | 'error';
  created_at: string;
}

export interface ChatMsg {
  id: string;
  repo_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface AskResponse {
  answer: string;
  user_message: ChatMsg;
  assistant_message: ChatMsg;
}

// ── API Functions ──────────────────────────────────────

/** Import a GitHub repo for indexing */
export async function uploadRepo(url: string): Promise<{ message: string; repo: Repo }> {
  const { data } = await api.post('/upload-repo', { url });
  return data;
}

/** Ask the AI a question about a repo */
export async function askQuestion(repoId: string, question: string): Promise<AskResponse> {
  const { data } = await api.post('/ask-question', { repo_id: repoId, question });
  return data;
}

/** Get chat history for a repo */
export async function getHistory(repoId: string): Promise<ChatMsg[]> {
  const { data } = await api.get(`/get-history/${repoId}`);
  return data;
}

/** List all imported repos */
export async function listRepos(): Promise<Repo[]> {
  const { data } = await api.get('/repos');
  return data;
}

/** Get a single repo by ID */
export async function getRepo(repoId: string): Promise<Repo> {
  const { data } = await api.get(`/repos/${repoId}`);
  return data;
}

export default api;
