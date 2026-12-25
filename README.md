# Bill Samjho

Pakistani gharano ke liye AI-powered utility bill explainer (K-Electric se shuruat).

## Project Structure

```text
bill-samjho/
├── server/   # Node.js + Express + MongoDB (ES Modules)
└── client/   # React (Vite) + Tailwind CSS + React Router + Axios
```

## Phase 1 Setup & Run Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local ya MongoDB Atlas URI)

### 1. Server Setup
```bash
cd server
npm install
cp .env.example .env
# .env file mein apna MONGO_URI aur JWT_SECRET set karein
npm run dev
```
Server default tor par `http://localhost:5000` par chalega.
Health check: `GET http://localhost:5000/api/health` -> `{ "status": "ok" }`

### 2. Client Setup
Naye terminal mein:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Client default tor par `http://localhost:5173` par chalega.

### Available Routes (Phase 1 Placeholders)
- `/` -> Dashboard
- `/dashboard` -> Dashboard
- `/upload` -> Bill Upload
- `/login` -> Login
- `/signup` -> Signup
- `*` -> 404 Not Found
