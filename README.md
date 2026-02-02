# 🎓 Gradia - AI-Powered Educational Platform

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React">
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=node.js" alt="Node.js">
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb" alt="MongoDB">
  <img src="https://img.shields.io/badge/Google-Gemini%20AI-4285F4?logo=google" alt="Gemini AI">
</div>

<br>

**Gradia** is a comprehensive AI-powered study platform designed to revolutionize the way students learn. Built with modern technologies and integrated with Google's Gemini AI, it provides intelligent study assistance, adaptive quizzes, smart flashcards, and personalized learning experiences.

---

## ✨ Features

### 🤖 AI Study Lab
- **AI Chat Assistant** - Get instant help with homework, concepts, and explanations powered by Gemini 2.5 Pro
- **Smart Flashcards** - AI-generated flashcard decks with spaced repetition learning
- **Adaptive Quizzes** - Personalized quizzes that adapt to your learning level
- **Mind Maps** - Visual concept maps generated from any topic

### 📚 Course Management
- Organize subjects, chapters, and topics
- Track progress across all your courses
- Attach files and notes to topics
- Hierarchical course structure

### 📅 Study Planner
- Task management with priorities
- Calendar integration
- Study session tracking
- Daily reminders and goals

### 📊 Analytics Dashboard
- Study time tracking
- Progress visualization
- Performance insights
- Achievement badges

### 💳 Subscription System
- Free tier with basic features
- Pro plans with unlimited AI access
- Razorpay payment integration
- Student discounts available

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animations
- **Radix UI** - Accessible components
- **TypeScript** - Type safety

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication

### AI & Cloud
- **Google Vertex AI** - Gemini 2.5 Pro integration
- **Google Cloud Storage** - File storage
- **Gemini Flash** - Fast AI responses

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Google Cloud account with Vertex AI enabled

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/R3BEL-thewanderer/Gradia-Ai.git
cd Gradia-Ai
```

2. **Install dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Configure environment variables**

Create `.env` file in `backend/`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/gradia
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Google Cloud
GCP_PROJECT_ID=your-project-id
GCP_LOCATION=us-central1

# Razorpay (optional)
RAZORPAY_KEY_ID=your-key
RAZORPAY_KEY_SECRET=your-secret
```

Create `.env.local` in `frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

4. **Run the application**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

5. **Open in browser**
```
http://localhost:3000
```

---

## 📁 Project Structure

```
Gradia-Ai/
├── backend/
│   ├── config/         # Database & AI configuration
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Auth, rate limiting
│   ├── models/         # MongoDB schemas
│   ├── routes/         # API endpoints
│   └── server.js       # Entry point
│
├── frontend/
│   ├── app/            # Next.js App Router pages
│   ├── components/     # Reusable UI components
│   ├── lib/            # Utilities & API client
│   └── public/         # Static assets
│
└── README.md
```

---

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### AI Features
- `POST /api/ai/chat` - AI chat messages
- `POST /api/ai/flashcards/generate` - Generate flashcards
- `POST /api/ai/quiz/generate` - Generate quizzes
- `POST /api/ai/mindmap/generate` - Generate mind maps

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `POST /api/courses/:id/subjects` - Add subject

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task

---

## 🎨 Screenshots

| Dashboard | AI Chat | Flashcards |
|-----------|---------|------------|
| Modern dashboard with stats | Intelligent chat assistant | Spaced repetition cards |

| Courses | Quiz | Analytics |
|---------|------|-----------|
| Hierarchical course structure | Adaptive quizzes | Progress tracking |

---

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Google Gemini AI](https://ai.google.dev/) for powerful AI capabilities
- [Next.js](https://nextjs.org/) for the amazing framework
- [Radix UI](https://www.radix-ui.com/) for accessible components
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling

---

<div align="center">
  <p>Made with ❤️ by <a href="https://github.com/R3BEL-thewanderer">R3BEL</a></p>
  <p>⭐ Star this repo if you find it helpful!</p>
</div>
