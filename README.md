# 🎓 Gradia - AI-Powered Educational Platform

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React">
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=node.js" alt="Node.js">
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb" alt="MongoDB">
  <img src="https://img.shields.io/badge/Google-Gemini%20AI-4285F4?logo=google" alt="Gemini AI">
</div>

<br>

**Gradia** is a comprehensive AI-powered study platform **especially designed for neurodivergent students** (ADHD, dyslexia, autism spectrum, and other learning differences). Built with modern technologies and integrated with Google's Gemini AI, it provides intelligent study assistance, adaptive quizzes, smart flashcards, and personalized learning experiences tailored to diverse learning styles.

---

## ✨ Features

### 🤖 AI Study Lab (Neurodivergent-Friendly)
- **AI Chat Assistant** - Get instant help with homework, concepts, and explanations in simple language powered by Gemini 2.5 (breaks complex topics into digestible chunks)
- **Smart Flashcards** - AI-generated flashcards with spaced repetition learning (great for ADHD & working memory support)
- **Adaptive Quizzes** - Personalized quizzes that adapt to your learning level and attention span
- **Mind Maps** - Visual concept maps for visual learners (helps with executive function)

### 📚 Course Management (ADHD-Friendly)
- Organize subjects into bite-sized chapters and topics (reduces overwhelm)
- Track progress across all your courses with visual indicators
- Attach files and notes to topics
- Hierarchical structure makes it easy to break down large topics

### 📅 Study Planner (Executive Function Support)
- Task management with priorities and time blocking
- Calendar integration with visual due dates
- Study session tracking and break reminders
- Daily goals and motivation badges for dopamine support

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
- **Google Vertex AI** - Gemini 2.5 models (Flash & Pro)
- **Google Cloud Storage** - File storage & uploads
- **Google Cloud Platform** - Project: gradia-485304, Region: us-central1
- **Service Account Authentication** - For secure API access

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
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gradia

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

# Google Cloud Vertex AI (Service Account)
GOOGLE_CLOUD_PROJECT_ID=gradia-485304
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=./config/gradia-service-account.json

# Google Cloud Storage
GOOGLE_CLOUD_STORAGE_BUCKET=gradia-user-uploads

# Razorpay Payment Integration
RAZORPAY_KEY_ID=rzp_key_xxxxx
RAZORPAY_KEY_SECRET=rzp_secret_xxxxx

# Optional: Admin email for notifications
ADMIN_EMAIL=admin@gradia.com
```

**Important**: Download `gradia-service-account.json` from GCP Console and place it in `backend/config/`. Never commit this file to Git!

Add to `.gitignore`:
```
backend/config/gradia-service-account.json
.env
.env.local
```

Create `.env.local` in `frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=615695877953-ar5dbibpndioncce05amq7gg6rgtfkbv.apps.googleusercontent.com
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxx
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

## � Deployment

### Cloud Run (Recommended)

**Prerequisites:**
- Google Cloud SDK installed
- GCP project with billing enabled
- Docker installed

**Steps:**

1. **Create Dockerfile** (already included):
```bash
cd backend
docker build -t gradia-backend .
```

2. **Push to Container Registry**:
```bash
# Configure Docker authentication
gcloud auth configure-docker

# Tag and push image
docker tag gradia-backend gcr.io/gradia-485304/gradia-backend
docker push gcr.io/gradia-485304/gradia-backend
```

3. **Deploy to Cloud Run**:
```bash
gcloud run deploy gradia-backend \
  --image gcr.io/gradia-485304/gradia-backend \
  --platform managed \
  --region us-central1 \
  --memory 512Mi \
  --timeout 3600 \
  --allow-unauthenticated \
  --set-env-vars MONGODB_URI=your-mongodb-url,GOOGLE_CLOUD_PROJECT_ID=gradia-485304
```

### Frontend Deployment (Vercel)

```bash
cd frontend
vercel deploy --prod
```

---

## 💰 Estimated Monthly Costs

| Service | Usage | Cost (USD) |
|---------|-------|-----------|
| Vertex AI (Gemini Flash) | 10K requests | $5-10 |
| Vertex AI (Gemini Pro) | 2K requests | $20-40 |
| Cloud Storage | 100GB | $2-5 |
| Cloud Run | 1M requests | $10-20 |
| MongoDB Atlas | M10 Cluster | $50 |
| **Total** | | **$87-125** |

---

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
