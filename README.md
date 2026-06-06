# 🧠 InterviewAI – Smart Interview Preparation Platform

A full-stack MERN application with **Generative AI** for mock interview practice, instant answer evaluation, and personalized coaching.

---

## ✨ Features

### 🤖 Generative AI (Claude by Anthropic)
- **Question Generation** – AI generates role-specific interview questions based on job role, tech stack, difficulty
- **Answer Evaluation** – Real-time scoring (0–10) with constructive feedback, strengths, improvements & ideal answers
- **Session Summary** – Comprehensive performance report with readiness assessment
- **AI Coach** – Interactive chat-based coaching for career advice and interview prep
- **Resume Tips** – Personalized resume recommendations based on target role & skills

### 🔐 Authentication & Security
- JWT-based authentication with secure token storage
- Password hashing with bcryptjs (12 salt rounds)
- Protected routes on both frontend & backend
- Rate limiting on API & AI routes
- Helmet.js security headers

### 🗄️ Backend APIs
- **Auth API** – Register, Login, Get Me, Logout
- **Interview API** – CRUD for sessions, answer submission, stats
- **AI API** – Question generation, evaluation, summary, chat, resume tips
- **User API** – Profile management, password change

---

## 🗂️ Project Structure

```
interview-prep/
├── backend/
│   ├── config/         # Database config
│   ├── controllers/    # Route handlers (auth, interview, ai, user)
│   ├── middleware/     # JWT auth middleware
│   ├── models/         # Mongoose models (User, InterviewSession)
│   ├── routes/         # Express route definitions
│   └── server.js       # Express app entry point
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/ # Layout, reusable components
│       ├── context/    # AuthContext (global auth state)
│       ├── pages/      # All page components
│       ├── services/   # Axios API service
│       └── styles/     # Global CSS design system
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Anthropic API Key → https://console.anthropic.com

---

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# backend/.env
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/interview-prep
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
ANTHROPIC_API_KEY=sk-ant-api03-...
NODE_ENV=development
```

```bash
# frontend/.env
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Run

```bash
# Terminal 1 – Backend
cd backend
npm run dev

# Terminal 2 – Frontend
cd frontend
npm start
```

Open http://localhost:3000

---

## 🐳 Docker Compose

```bash
docker-compose up --build
```

Services:
- **MongoDB** → port 27017
- **Backend** → port 5000
- **Frontend** → port 3000

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET  | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout |

### Interviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/interviews` | List sessions |
| POST | `/api/interviews` | Create session |
| GET  | `/api/interviews/:id` | Get session |
| PUT  | `/api/interviews/:id` | Update session/answer |
| DELETE | `/api/interviews/:id` | Delete session |
| GET  | `/api/interviews/stats/overview` | User stats |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-questions` | Generate questions |
| POST | `/api/ai/evaluate-answer` | Score & feedback |
| POST | `/api/ai/session-summary` | Full summary |
| POST | `/api/ai/chat` | AI Coach chat |
| POST | `/api/ai/resume-tips` | Resume tips |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/users/profile` | Get profile |
| PUT  | `/api/users/profile` | Update profile |
| PUT  | `/api/users/change-password` | Change password |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Custom CSS with design tokens |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI | Anthropic Claude API (`claude-opus-4-5`) |
| Auth | JWT, bcryptjs |
| Security | Helmet, CORS, express-rate-limit |

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `backend/controllers/aiController.js` | All Generative AI logic |
| `backend/middleware/auth.js` | JWT authentication |
| `backend/models/InterviewSession.js` | Session data model |
| `frontend/src/context/AuthContext.js` | Global auth state |
| `frontend/src/services/api.js` | All API calls |
| `frontend/src/pages/InterviewPage.js` | Core interview experience |

---

## 🔒 Security Notes

- Change `JWT_SECRET` to a strong random string in production
- Use MongoDB Atlas with IP allowlisting for production
- Set `NODE_ENV=production` to disable error stack traces
- Keep `ANTHROPIC_API_KEY` server-side only (never expose to frontend)

---

Made with ❤️ using the MERN Stack + Claude AI
