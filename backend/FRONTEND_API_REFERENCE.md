# Gradia - Frontend API Reference

**Base URL (Dev):** `http://localhost:5000/api`
**Base URL (Prod):** `https://api.gradia.edu/api` (Placeholder)

---

## 1. Authentication Flow

### JWT Authentication
- **Header Format:** `Authorization: Bearer <token>`
- **Token Expiry:** 24 hours (Access Token)
- **Token Payload:** `{ id, email, role, plan }`
- **Error Handling:**
    - `401 Unauthorized`: Token missing, invalid, or expired. frontend should redirect to `/login`.
    - `403 Forbidden`: Valid token but insufficient permissions (e.g., trying to access admin routes).

### Onboarding Flow
1. **Register** -> Get Token
2. **Onboarding API** -> Submit Education Level & Goals
3. **Dashboard** -> Access granted

---

## 2. Rate Limits & Plans

| Feature | Free | Pro (₹249) | Student (₹399) | Elite (₹499) |
| :--- | :--- | :--- | :--- | :--- |
| **AI Chat** | 10/day | 50/day | 150/day | 150/day |
| **Flashcards** | 2/week | 5/day | 15/day | 15/day |
| **Quizzes** | 0 | 3/day | 8/day | 8/day |
| **Mind Maps** | 1/week | 2/day | 5/day | 5/day |

---

## 3. API Endpoints

### 🔐 Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/register` | No | Register new user | `{ email, password, name }` |
| `POST` | `/login` | No | Login user | `{ email, password }` |
| `POST` | `/google` | No | Google OAuth | `{ googleId, email, name, profilePicture }` |
| `GET` | `/me` | Yes | Get current user | - |
| `PUT` | `/profile` | Yes | Update profile | `{ name, educationLevel, goals[] }` |
| `POST` | `/onboarding` | Yes | Complete onboarding | `{ educationLevel, goals[], selectedCourses[] }` |
| `POST` | `/logout` | Yes | Logout | - |

### 👤 User (`/api/users`)

| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/plans` | No | Get subscription plans | - |
| `GET` | `/subscription` | Yes | Get subscription details | - |
| `GET` | `/usage` | Yes | Get AI usage & limits | - |
| `GET` | `/stats` | Yes | Get study stats | - |
| `PUT` | `/settings` | Yes | Update settings | `{ weeklyGoalHours, notifications, theme }` |
| `DELETE` | `/account` | Yes | Delete account | `{ password, confirmation }` |

### 📚 Course Management (`/api/courses`)

| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/` | Yes | Create course | `{ title, description, category, level }` |
| `GET` | `/` | Yes | Get all courses | `?archived=true` |
| `GET` | `/:id` | Yes | Get course details | - |
| `PUT` | `/:id` | Yes | Update course | `{ title, description, ... }` |
| `DELETE` | `/:id` | Yes | Delete course | - |
| `POST` | `/:id/subjects` | Yes | Add subject | `{ name, description }` |
| `POST` | `/:cId/subjects/:sId/chapters` | Yes | Add chapter | `{ title, description }` |
| `POST` | `/:cId/subjects/:sId/chapters/:chId/topics` | Yes | Add topic | `{ title, content }` |

### 🤖 AI Study Lab (`/api/ai`)

#### Chat (`/api/ai/chat`)
| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/chat` | Yes | Send message | `{ message, conversationId, context }` |
| `GET` | `/chat/conversations` | Yes | List conversations | - |
| `GET` | `/chat/history/:id` | Yes | Get history | - |

#### Flashcards (`/api/ai/flashcards`)
| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/generate` | Yes | Generate cards | `{ topicId, numberOfCards, difficulty }` |
| `GET` | `/` | Yes | Get cards | `?topicId=...` |
| `PUT` | `/:id/review` | Yes | Record review | `{ quality: 0-5 }` |

#### Quiz (`/api/ai/quiz`)
| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/generate` | Yes | Generate quiz | `{ topicId, numberOfQuestions, difficulty }` |
| `POST` | `/:id/start` | Yes | Start quiz attempt | - |
| `POST` | `/:id/submit` | Yes | Submit answers | `{ answers: [{ questionId, answer }] }` |
| `GET` | `/:id` | Yes | Get quiz details | - |

#### Mind Maps (`/api/ai/mindmap`)
| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/generate` | Yes | Generate Mind Map | `{ topic, context }` |
| `GET` | `/` | Yes | List Mind Maps | - |
| `GET` | `/:id` | Yes | Get Mind Map details | - |
| `POST` | `/save` | Yes | Save Manual Changes | `{ id, data }` |
| `DELETE` | `/:id` | Yes | Delete Mind Map | - |

#### Weekly Reports (`/api/reports`)
| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/generate-weekly` | Yes | Trigger Report Gen | - |
| `GET` | `/weekly/:userId` | Yes | Get User Reports | - |
| `GET` | `/:id` | Yes | Get Report Details | - |

### ✅ Tasks (`/api/tasks`)

| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/` | Yes | Create task | `{ title, dueDate, priority, courseId }` |
| `GET` | `/` | Yes | Get tasks | `?status=pending&priority=high` |
| `GET` | `/calendar` | Yes | Get calendar tasks | `?start=DATE&end=DATE` |
| `POST` | `/:id/complete` | Yes | Complete task | `{ actualDuration }` |

### 💳 Payment (`/api/payment`)

| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/plans` | No | Get plans | - |
| `POST` | `/create-order` | Yes | Create Razorpay Order | `{ planId: "pro"|"student"|"elite" }` |
| `POST` | `/verify` | Yes | Verify Payment | `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` |
| `GET` | `/history` | Yes | Payment history | - |

### 📁 Files (`/api/files`)

| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/upload` | Yes | Upload file | Multipart: `file` |
| `GET` | `/:fileId` | Yes | Get signed URL | `?download=true` |
| `GET` | `/user/:userId` | Yes | List user files | - |

### 🛡️ Verification (`/api/verification`)

| Method | Endpoint | Auth | Description | Body / Query |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/submit` | Yes | Submit docs | Multipart: `document`, `institutionName` |
| `GET` | `/status` | Yes | Check status | - |

### 📊 Analytics (`/api/analytics`)

| Method | Endpoint | Auth | Description | Body |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/stats` | Yes | User Dashboard Stats | `?period=7d` |
| `GET` | `/charts` | Yes | Progress Charts | `?days=7` |
| `GET` | `/usage` | Yes | AI Usage Metrics | - |

### 👑 Admin (`/api/admin`)
*Requires `role: "admin"`*
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/users` | List all users |
| `GET` | `/stats` | Platform stats |
| `PUT` | `/users/:id` | Update user status |

---

## 4. Error Codes

| Code | Meaning | Cause |
| :--- | :--- | :--- |
| `400` | Bad Request | Missing fields, invalid data |
| `401` | Unauthorized | Token missing or expired |
| `403` | Forbidden | Valid token but no permission (Plan limit / Admin only) |
| `404` | Not Found | Resource does not exist |
| `429` | Too Many Requests | Rate limit exceeded (See Plan Limits) |
| `500` | Server Error | Backend crash or DB error |

---

## 5. Environment Variables
Frontend needs these values in `.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=<your_razorpay_key_id>
VITE_GOOGLE_CLIENT_ID=<your_google_client_id>
```

---

## 7. Data Structures

### User Object
```json
{
  "_id": "65b2...",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user", // "user", "admin"
  "educationLevel": "undergraduate",
  "goals": ["Learn React", "Master Python"],
  "subscription": {
    "plan": "pro", // "free", "pro", "student", "elite"
    "status": "active",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-02-01T00:00:00.000Z"
  },
  "verification": {
    "isStudentVerified": false,
    "status": "pending" // "pending", "approved", "rejected"
  },
  "aiUsage": {
    "chat": { "daily": 12, "weekly": 45, "resetDate": "..." },
    "flashcards": { "daily": 2, "weekly": 10, "resetDate": "..." },
    "quizzes": { "daily": 1, "resetDate": "..." }
  },
  "streaks": {
    "current": 5,
    "longest": 12,
    "lastActiveAt": "..."
  }
}
```

### Course Object
```json
{
  "_id": "65c3...",
  "title": "Advanced Mathematics",
  "description": "Calculus and Linear Algebra",
  "progress": 45, // 0-100 percentage
  "totalStudyTime": 120, // minutes
  "subjects": [
    {
      "_id": "...",
      "name": "Calculus",
      "color": "#135bec",
      "progress": 60,
      "chapters": [
        {
          "_id": "...",
          "title": "Derivatives",
          "topics": [
            {
              "_id": "...",
              "title": "Chain Rule",
              "completed": true,
              "attachedFiles": [{ "filename": "notes.pdf", "storagePath": "..." }]
            }
          ]
        }
      ]
    }
  ]
}
```

### Flashcard Object
```json
{
  "_id": "65d4...",
  "front": "What is the powerhouse of the cell?",
  "back": "Mitochondria",
  "difficulty": "medium", // "easy", "medium", "hard"
  "masteryLevel": "learning", // "new", "learning", "reviewing", "mastered"
  "nextReviewAt": "2024-01-30T10:00:00.000Z",
  "topicTitle": "Cell Biology",
  "isAIGenerated": true
}
```

### Quiz Object
```json
{
  "_id": "65e5...",
  "title": "Quiz: Cell Biology",
  "difficulty": "medium",
  "questionCount": 10,
  "timeLimit": 15, // minutes
  "status": "completed", // "not_started", "in_progress", "completed"
  "score": 80, // percentage
  "correctAnswers": 8,
  "questions": [
    {
      "type": "multiple_choice",
      "question": "Which organelle...",
      "options": ["Mitochondria", "Nucleus", "Ribosome", "Golgi"],
      "correctAnswer": 0,
      "userAnswer": 0,
      "isCorrect": true,
      "explanation": "Mitochondria generate most of the chemical energy..."
    }
  ]
}
```

### Task Object
```json
{
  "_id": "65f6...",
  "title": "Complete Chapter 3",
  "dueDate": "2024-02-01T00:00:00.000Z",
  "priority": "high", // "low", "medium", "high"
  "status": "pending", // "pending", "in_progress", "completed"
  "subjectName": "Calculus",
  "estimatedMinutes": 60
}
```

### Conversation Object (Chat)
```json
{
  "_id": "65a1...",
  "title": "Explaining Quantum Physics",
  "lastMessagePreview": "Quantum entanglement is...",
  "lastMessageAt": "2024-01-28T10:30:00.000Z",
  "contextType": "general", // "general", "pdf", "topic"
  "messages": [
    { "role": "user", "content": "Explain entanglement" },
    { "role": "model", "content": "Entanglement is..." }
  ]
}
```

### Payment Object
```json
{
  "_id": "65b9...",
  "orderId": "order_N1...",
  "amount": 249, // Rupees
  "status": "captured", // "created", "captured", "failed"
  "plan": "pro",
  "subscriptionStart": "2024-01-01...",
  "subscriptionEnd": "2024-02-01..."
}
```

### Verification Object
```json
{
  "_id": "65c8...",
  "status": "pending", // "pending", "approved", "rejected"
  "documents": [
    { "type": "studentId", "filename": "id_card.jpg" }
  ],
  "submittedAt": "2024-01-29T..."
}
```

---

## 8. Authentication Flow
