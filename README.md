# 🚀 Business Assistant AI — Full MERN Stack App

A production-ready business management web app with AI-powered assistance, task management, CRM, and notes.

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| AI | OpenAI API (with mock fallback) |

---

## 📁 Project Structure

```
business-assistant/
├── server/                   # Node.js + Express backend
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── customerController.js
│   │   ├── noteController.js
│   │   └── aiController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   ├── Customer.js
│   │   └── Note.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   ├── customers.js
│   │   ├── notes.js
│   │   └── ai.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── client/                   # React + Vite frontend
    ├── src/
    │   ├── components/
    │   │   └── Layout.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Tasks.jsx
    │   │   ├── Customers.jsx
    │   │   ├── Notes.jsx
    │   │   └── AIAssistant.jsx
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## ⚙️ Installation Guide

### Step 1 — Clone & navigate

```bash
cd business-assistant
```

### Step 2 — Setup MongoDB Atlas

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster
3. Create a database user (remember username + password)
4. Whitelist your IP (or use 0.0.0.0/0 for any)
5. Click **Connect → Drivers** and copy your connection string

### Step 3 — Configure server environment

```bash
cd server
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/business-assistant
JWT_SECRET=your_super_secret_key_here_make_it_long_and_random
OPENAI_API_KEY=sk-your-openai-key-here   # Optional, mock works without it
CLIENT_URL=http://localhost:5173
```

### Step 4 — Install & run backend

```bash
cd server
npm install
npm run dev     # Development (nodemon)
# OR
npm start       # Production
```

Server runs at: `http://localhost:5000`

### Step 5 — Install & run frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 🔌 API Reference

### Auth Routes (`/api/auth`)

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| POST | `/api/auth/signup` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Task Routes (`/api/tasks`)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/tasks` | Get all tasks (with filters) |
| GET | `/api/tasks/stats` | Get task statistics |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

Query params: `?status=pending&priority=high&search=keyword`

### Customer Routes (`/api/customers`)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/customers` | Get all customers |
| GET | `/api/customers/count` | Get customer counts |
| POST | `/api/customers` | Add customer |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |

### Note Routes (`/api/notes`)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/notes` | Get all notes |
| POST | `/api/notes` | Create note |
| PUT | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |

### AI Route (`/api/ai`)

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/ai/chat` | Send message to AI |

---

## 🧪 Sample API Requests (Postman)

### Signup
```json
POST /api/auth/signup
{
  "name": "John Smith",
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "name": "John Smith", "email": "john@example.com" }
}
```

### Create Task
```json
POST /api/tasks
Authorization: Bearer <token>
{
  "title": "Prepare Q4 report",
  "description": "Compile all Q4 metrics",
  "deadline": "2024-12-31",
  "status": "pending",
  "priority": "high"
}
```

### AI Chat
```json
POST /api/ai/chat
Authorization: Bearer <token>
{
  "message": "How to increase sales for my small business?"
}
```
**Response:**
```json
{
  "response": "Here are proven strategies...",
  "source": "mock"   // or "openai"
}
```

---

## 🌟 Features

- ✅ JWT Authentication (signup/login/logout)
- ✅ Dashboard with live stats
- ✅ Task management with priority, status, deadline
- ✅ Filter tasks by status + search
- ✅ Customer CRM with search & status filter
- ✅ Color-coded masonry notes
- ✅ AI chat with smart business advice
- ✅ OpenAI integration + mock fallback
- ✅ Responsive dark UI
- ✅ Toast notifications
- ✅ Loading spinners
- ✅ Protected routes

---

## 💡 Optional Enhancements

- Add email notifications with Nodemailer
- Deploy backend to Railway/Render
- Deploy frontend to Vercel/Netlify
- Add file uploads with Multer + S3
- Add export to CSV for tasks/customers
- Add Google OAuth with Passport.js

---

## 🔐 Security Best Practices

- Passwords hashed with bcryptjs (12 rounds)
- JWT stored in localStorage (upgrade to httpOnly cookies for production)
- All routes protected with auth middleware
- Environment variables for all secrets
- Input validation on all endpoints
