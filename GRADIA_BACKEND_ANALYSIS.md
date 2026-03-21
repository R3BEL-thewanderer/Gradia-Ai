# Gradia Backend - Comprehensive Analysis for Neurodivergent Accessibility Features

## Executive Summary

This analysis provides a complete breakdown of the Gradia backend codebase to support the implementation of neurodivergent-friendly features. **Critical finding:** The User model lacks a dedicated `preferences` field for accessibility settings, which is the primary blocker for implementing personalized accessibility features.

---

## 1. Project Overview

### Technology Stack
| Component | Technology | Version |
|-----------|------------|---------|
| Runtime | Node.js | ≥18.0.0 |
| Framework | Express.js | 4.21.x |
| Database | MongoDB Atlas | Mongoose 8.x |
| AI/LLM | Google Vertex AI | Gemini 2.5 |
| Storage | Google Cloud Storage | @google-cloud/storage |
| Payments | Razorpay | razorpay |
| Auth | JWT + bcrypt | jsonwebtoken, bcrypt |

### Directory Structure
```
backend/
├── config/
│   ├── database.js       # MongoDB connection
│   ├── storage.js        # Google Cloud Storage client
│   └── vertexAI.js       # Gemini AI configuration
├── controllers/
│   ├── aiChatController.js
│   ├── flashcardController.js
│   ├── quizController.js
│   ├── userController.js
│   └── ...
├── middleware/
│   ├── auth.js           # JWT authentication
│   ├── rateLimiter.js    # Subscription-based limits
│   └── errorHandler.js   # Global error handling
├── models/
│   ├── User.js           # ⚠️ CRITICAL - Needs preferences field
│   ├── Task.js           # Has timer functionality
│   ├── Course.js         # Hierarchical content structure
│   ├── Flashcard.js      # Spaced repetition (SM-2)
│   ├── Quiz.js           # AI-generated assessments
│   ├── Conversation.js   # AI chat history
│   └── ...
├── routes/
├── services/
│   └── cronService.js    # Scheduled reports
├── utils/
│   ├── fileParser.js     # PDF/document parsing
│   └── pdfGenerator.js   # Report generation
└── server.js             # Entry point
```

---

## 2. Database Models (Critical for Accessibility)

### 2.1 User Model (`models/User.js`)

**⚠️ CRITICAL GAP:** No `preferences` field exists for storing neurodivergent accessibility settings.

#### Current Schema Structure
```javascript
{
  // Authentication
  email: { type: String, required: true, unique: true },
  password: { type: String, select: false },
  googleId: { type: String },
  
  // Profile
  name: { type: String, required: true },
  profilePicture: String,
  educationLevel: { type: String, enum: ['high_school', 'undergraduate', 'graduate', 'professional'] },
  goals: [String],
  
  // Onboarding
  onboardingCompleted: { type: Boolean, default: false },
  
  // Subscription
  subscription: {
    plan: { type: String, enum: ['free', 'pro', 'student', 'elite'], default: 'free' },
    status: { type: String, enum: ['active', 'expired', 'cancelled'] },
    startDate: Date,
    endDate: Date,
    autoRenew: Boolean
  },
  
  // Verification
  verification: {
    isVerified: Boolean,
    status: String,
    expiryDate: Date
  },
  
  // AI Usage Tracking (Rate Limiting)
  aiUsage: {
    chat: { daily: Number, weekly: Number, resetDate: Date, weeklyResetDate: Date },
    flashcards: { daily: Number, weekly: Number, resetDate: Date, weeklyResetDate: Date },
    quizzes: { daily: Number, resetDate: Date },
    mindmaps: { daily: Number, weekly: Number, resetDate: Date, weeklyResetDate: Date }
  },
  
  // Activity Stats
  stats: {
    totalStudyTime: Number,
    tasksCompleted: Number,
    flashcardsReviewed: Number,
    quizzesTaken: Number,
    currentStreak: Number,
    longestStreak: Number
  }
}
```

#### Existing Methods
- `comparePassword(candidatePassword)` - Password verification
- `hasActiveSubscription()` - Subscription status check
- `getRateLimits()` - Returns plan-based limits
- `resetUsageIfNeeded()` - Resets daily/weekly counters
- `toPublicJSON()` - Safe user data export

#### **RECOMMENDED ADDITION: Accessibility Preferences**
```javascript
// Add to User schema
accessibilityPreferences: {
  // Display Preferences
  textSimplification: {
    enabled: { type: Boolean, default: false },
    level: { type: String, enum: ['minimal', 'moderate', 'significant'], default: 'moderate' }
  },
  
  // Reading Preferences
  fontPreferences: {
    useOpenDyslexic: { type: Boolean, default: false },
    fontSize: { type: String, enum: ['normal', 'large', 'extra-large'], default: 'normal' },
    lineSpacing: { type: String, enum: ['normal', 'relaxed', 'loose'], default: 'normal' }
  },
  
  // Task Management
  microTasking: {
    enabled: { type: Boolean, default: false },
    maxSubtaskDuration: { type: Number, default: 15 }, // minutes
    breakReminders: { type: Boolean, default: true },
    pomodoroDuration: { type: Number, default: 25 }
  },
  
  // Focus & Attention
  focusMode: {
    reduceAnimations: { type: Boolean, default: false },
    hideNonEssentialUI: { type: Boolean, default: false },
    quietNotifications: { type: Boolean, default: false }
  },
  
  // Learning Style
  contentAdaptation: {
    preferVisualContent: { type: Boolean, default: false },
    includeExamples: { type: Boolean, default: true },
    stepByStepBreakdown: { type: Boolean, default: false },
    useBulletPoints: { type: Boolean, default: true }
  },
  
  // Cognitive Load
  cognitiveSupport: {
    showProgressIndicators: { type: Boolean, default: true },
    chunkInformation: { type: Boolean, default: false },
    useColorCoding: { type: Boolean, default: true },
    simplifyNavigation: { type: Boolean, default: false }
  }
}
```

---

### 2.2 Task Model (`models/Task.js`)

**EXCELLENT FOR MICRO-TASKS:** Already has detailed timer and session tracking.

#### Key Schema Fields
```javascript
{
  userId: ObjectId,
  title: String,
  description: String,
  type: { type: String, enum: ['study', 'assignment', 'exam', 'event', 'other'] },
  priority: { type: String, enum: ['low', 'medium', 'high'] },
  status: { type: String, enum: ['pending', 'in_progress', 'completed', 'overdue'] },
  
  // Scheduling
  dueDate: Date,
  dueTime: String,
  reminders: [{ time: Date, sent: Boolean }],
  
  // Course Association
  courseId: ObjectId,
  subjectId: ObjectId,
  chapterId: ObjectId,
  topicId: ObjectId,
  
  // Timer Functionality ← CRITICAL FOR ACCESSIBILITY
  timer: {
    isActive: { type: Boolean, default: false },
    startedAt: Date,
    pausedAt: Date,
    totalElapsedSeconds: { type: Number, default: 0 },
    sessions: [{
      startTime: Date,
      endTime: Date,
      duration: Number
    }]
  },
  
  // Completion
  completedAt: Date,
  estimatedMinutes: Number,
  actualMinutes: Number
}
```

#### **RECOMMENDED ADDITION: Micro-Task Support**
```javascript
// Add to Task schema
microTask: {
  isSubtask: { type: Boolean, default: false },
  parentTaskId: { type: ObjectId, ref: 'Task' },
  subtasks: [{
    title: String,
    estimatedMinutes: { type: Number, default: 15 },
    completed: { type: Boolean, default: false },
    completedAt: Date,
    order: Number
  }],
  autoGeneratedSubtasks: Boolean,
  breakAfterCompletion: { type: Boolean, default: true }
}
```

---

### 2.3 Course Model (`models/Course.js`)

Hierarchical structure ideal for content chunking and progressive learning.

```javascript
// Structure: Course > Subject > Chapter > Topic
{
  userId: ObjectId,
  title: String,
  description: String,
  category: String,
  progress: Number, // 0-100
  
  subjects: [{
    name: String,
    color: String,
    icon: String,
    progress: Number,
    
    chapters: [{
      title: String,
      description: String,
      order: Number,
      progress: Number,
      
      topics: [{
        title: String,
        content: String,           // ← Can be simplified via AI
        completed: Boolean,
        studyTime: Number,
        attachedFiles: [{ filename, storagePath, fileSize, mimeType }],
        generatedFlashcards: [ObjectId],
        generatedQuizzes: [ObjectId]
      }]
    }]
  }]
}
```

**INTEGRATION POINT:** Topic content can be passed through AI text simplification before display.

---

### 2.4 Flashcard Model (`models/Flashcard.js`)

Uses SM-2 spaced repetition algorithm - can be adapted for neurodivergent learners.

```javascript
{
  userId: ObjectId,
  courseId: ObjectId,
  topicId: ObjectId,
  
  // Content
  front: String,
  back: String,
  hint: String,
  
  // Difficulty
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
  masteryLevel: { type: String, enum: ['new', 'learning', 'reviewing', 'mastered'] },
  
  // Spaced Repetition (SM-2)
  reviewCount: Number,
  correctCount: Number,
  lastReviewedAt: Date,
  nextReviewAt: Date,
  easeFactor: { type: Number, default: 2.5 },
  interval: { type: Number, default: 1 },  // days
  
  // Generation Info
  isAIGenerated: Boolean,
  aiGenerationDetails: { model, prompt, generatedAt }
}
```

**ACCESSIBILITY ENHANCEMENT:** Add field to track if flashcard was simplified:
```javascript
simplification: {
  isSimplified: Boolean,
  originalContent: { front: String, back: String },
  simplificationLevel: String
}
```

---

### 2.5 Conversation Model (`models/Conversation.js`)

Stores AI chat history with context support.

```javascript
{
  userId: ObjectId,
  title: String,
  
  // Messages
  messages: [{
    role: { type: String, enum: ['user', 'model'] },
    content: String,
    images: [{ mimeType, data }],  // Multimodal support
    tokens: Number,
    timestamp: Date
  }],
  
  // Context
  context: {
    type: { type: String, enum: ['general', 'topic', 'document'] },
    courseId: ObjectId,
    topicId: ObjectId,
    documentContent: String,
    contextTitle: String
  },
  
  // Metadata
  messageCount: Number,
  totalTokens: Number,
  isArchived: Boolean,
  isPinned: Boolean
}
```

**INTEGRATION POINT:** Add system instruction for simplified responses based on user preferences.

---

### 2.6 Other Models (Summary)

| Model | Purpose | Accessibility Relevance |
|-------|---------|------------------------|
| `Quiz.js` | AI-generated assessments | Can adapt difficulty, time limits, question format |
| `Payment.js` | Razorpay transactions | N/A |
| `Verification.js` | Student ID verification | N/A |
| `MindMap.js` | Visual knowledge maps | High - visual learning support |
| `WeeklyReport.js` | AI performance insights | Can include accessibility-focused feedback |
| `Admin.js` | Platform administration | N/A |

---

## 3. Vertex AI Integration

### Configuration (`config/vertexAI.js`)

```javascript
// Authentication
const storage = new Storage({
  projectId: 'gradia-485304',
  credentials: serviceAccountCredentials  // From environment
});

// Models
const MODELS = {
  chat: 'gemini-2.5-flash',      // Fast responses
  mindmap: 'gemini-2.5-flash',
  flashcards: 'gemini-2.5-pro',  // Higher quality
  quizzes: 'gemini-2.5-pro'
};

// Generation Config
const generationConfig = {
  maxOutputTokens: 8192,
  temperature: 0.7,
  topP: 0.95
};
```

### Available Methods
- `isConfigured()` - Check if Vertex AI is ready
- `generateWithFlash(prompt, systemPrompt)` - Fast chat responses
- `generateWithPro(prompt, systemPrompt)` - Quality content generation
- `generateChatResponse(history, systemPrompt)` - Multi-turn conversations
- `streamResponse(prompt, systemPrompt, onChunk)` - Streaming output
- `parseJSONResponse(content)` - Extract JSON from AI responses

### Current System Prompts (Controllers)

**Chat System Prompt:**
```javascript
const SYSTEM_PROMPTS = {
  chat: `You are an AI tutor assistant for Gradia. Your role is to:
- Provide clear, accurate explanations
- Break down complex topics
- Encourage critical thinking
- Be patient and supportive
- Adapt language to student's education level`,

  withContext: `You are an AI tutor with access to course materials...`
};
```

**Flashcard System Prompt:**
```javascript
getFlashcardSystemPrompt = (numberOfCards, topicTitle, educationLevel, difficulty) => `
You are a flashcard generation expert for Gradia.
Generate ${numberOfCards} flashcards for: "${topicTitle}"
Education level: ${educationLevel}
Difficulty: ${difficulty}
...
`;
```

**Quiz System Prompt:**
```javascript
getQuizSystemPrompt = (numberOfQuestions, topicTitle, subject, difficulty, questionTypes, educationLevel) => `
You are a quiz generation expert for Gradia's Test Mode.
Create ${numberOfQuestions} ${difficulty} questions about: "${topicTitle}"
Subject: ${subject}
Education level: ${educationLevel}
...
`;
```

### **RECOMMENDED: Accessibility-Aware System Prompts**

Add to `vertexAI.js`:
```javascript
// New function for accessibility-aware prompts
function getAccessibilityInstructions(preferences) {
  const instructions = [];
  
  if (preferences?.textSimplification?.enabled) {
    const level = preferences.textSimplification.level;
    instructions.push(`SIMPLIFY ALL TEXT to ${level} level:
      - Use short sentences (max 15 words)
      - Avoid jargon and technical terms when possible
      - Define necessary technical terms inline
      - Use clear, direct language`);
  }
  
  if (preferences?.contentAdaptation?.stepByStepBreakdown) {
    instructions.push(`STRUCTURE responses as numbered steps:
      1. Start with the main concept
      2. Break into small, digestible parts
      3. End with a brief summary`);
  }
  
  if (preferences?.contentAdaptation?.useBulletPoints) {
    instructions.push(`USE BULLET POINTS liberally for lists and key points`);
  }
  
  if (preferences?.contentAdaptation?.includeExamples) {
    instructions.push(`INCLUDE a concrete, relatable example for every concept`);
  }
  
  if (preferences?.contentAdaptation?.preferVisualContent) {
    instructions.push(`DESCRIBE visual representations where helpful (diagrams, flowcharts)`);
  }
  
  return instructions.length > 0 
    ? `\n\nACCESSIBILITY REQUIREMENTS:\n${instructions.join('\n\n')}`
    : '';
}
```

---

## 4. API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | No | Register new user |
| POST | `/login` | No | Login with email/password |
| POST | `/google` | No | Google OAuth login |
| GET | `/me` | Yes | Get current user profile |
| PUT | `/profile` | Yes | Update profile |
| POST | `/onboarding` | Yes | Complete onboarding |

### User (`/api/users`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/plans` | No | List subscription plans |
| GET | `/subscription` | Yes | Get subscription status |
| GET | `/usage` | Yes | Get AI usage limits |
| GET | `/stats` | Yes | Get study statistics |
| PUT | `/settings` | Yes | Update settings (**EXTEND FOR PREFERENCES**) |

### AI Features (`/api/ai`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/chat` | Yes | Send chat message |
| GET | `/chat/conversations` | Yes | List conversations |
| POST | `/flashcards/generate` | Yes | Generate flashcards |
| PUT | `/flashcards/:id/review` | Yes | Record review (SM-2) |
| POST | `/quiz/generate` | Yes | Generate quiz |
| POST | `/quiz/:id/submit` | Yes | Submit quiz answers |
| POST | `/mindmap/generate` | Yes | Generate mind map |

### Tasks (`/api/tasks`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | Yes | Create task |
| GET | `/` | Yes | List tasks |
| GET | `/calendar` | Yes | Get calendar view |
| POST | `/:id/complete` | Yes | Mark complete |

### **NEW ENDPOINTS NEEDED**

```javascript
// User Preferences
PUT  /api/users/preferences          // Update accessibility preferences
GET  /api/users/preferences          // Get current preferences

// Text Simplification (New Service)
POST /api/ai/simplify                // Simplify text content
  Body: { text: String, level: 'minimal'|'moderate'|'significant' }

// Micro-Task Generation
POST /api/tasks/:id/generate-subtasks   // AI-generate subtasks
  Body: { maxSubtaskMinutes: Number }

// Adaptive Content
GET  /api/courses/:cId/.../topics/:tId/content  // Get adapted content
  Query: ?simplify=true&level=moderate
```

---

## 5. Middleware

### Authentication (`middleware/auth.js`)

```javascript
// Middleware chain available:
- authenticateToken      // Required for protected routes
- optionalAuth           // Doesn't fail if no token
- requireOnboarding      // Blocks until onboarding complete
- requirePlan(['pro'])   // Requires specific plan
- requireActivePlan()    // Requires non-free plan
- requireActiveSubscription  // Checks expiry
- requireStudentVerification // For student plan
- requireAdmin           // Admin/SuperAdmin only
```

**INTEGRATION POINT:** Add middleware to attach user preferences to request:
```javascript
const attachPreferences = async (req, res, next) => {
  if (req.user) {
    req.accessibilityPrefs = req.user.accessibilityPreferences || {};
  }
  next();
};
```

### Rate Limiter (`middleware/rateLimiter.js`)

```javascript
const LIMITS = {
  free: {
    chat: { daily: 999 },      // Unlimited for hackathon
    flashcards: { daily: 999 },
    quizzes: { daily: 999 },
    mindmaps: { daily: 999 }
  },
  pro: {
    chat: { daily: 50 },
    flashcards: { daily: 5, weekly: 35 },
    quizzes: { daily: 3 },
    mindmaps: { daily: 2, weekly: 14 }
  },
  student: {
    chat: { daily: 150 },
    flashcards: { daily: 15, weekly: 105 },
    quizzes: { daily: 8 },
    mindmaps: { daily: 5, weekly: 35 }
  },
  elite: {
    chat: { daily: 150 },
    flashcards: { daily: 15, weekly: 105 },
    quizzes: { daily: 8 },
    mindmaps: { daily: 5, weekly: 35 }
  }
};

// Usage:
app.use('/api/ai/chat', checkUsageLimit('chat'));
```

### Error Handler (`middleware/errorHandler.js`)

Custom error classes available:
- `APIError` - Base class (statusCode, code)
- `NotFoundError` - 404
- `ValidationError` - 400 with errors array
- `AuthError` - 401
- `ForbiddenError` - 403
- `RateLimitError` - 429

**ENHANCEMENT:** Add accessibility-friendly error messages:
```javascript
if (req.accessibilityPrefs?.textSimplification?.enabled) {
  response.simplifiedError = getSimplifiedErrorMessage(code);
}
```

---

## 6. File Upload System

### Storage Configuration (`config/storage.js`)

```javascript
const config = {
  bucket: { name: 'gradia-user-uploads' },
  limits: {
    maxFileSize: 10 * 1024 * 1024,  // 10MB
    maxFilesPerUpload: 5
  },
  allowedTypes: {
    documents: ['application/pdf', 'application/msword', ...],
    images: ['image/jpeg', 'image/png', 'image/webp']
  }
};
```

**CloudStorageClient Methods:**
- `uploadFile(buffer, destination, metadata)`
- `uploadFromPath(localPath, destination, metadata)`
- `getSignedUrl(filePath, expirationMinutes=60)`
- `deleteFile(filePath)`
- `listFiles(prefix)`
- `getFileMetadata(filePath)`

---

## 7. Security Measures

| Security Layer | Implementation |
|----------------|----------------|
| Authentication | JWT (24h expiry) via `Authorization: Bearer <token>` |
| Password Storage | bcrypt with salt rounds |
| Headers | Helmet.js for security headers |
| CORS | Configured for frontend URL |
| Rate Limiting | Subscription-based per-feature limits |
| Database | MongoDB Atlas with TLS |
| Storage | GCS with signed URLs (1-hour expiry) |
| Environment | dotenv for secrets management |

**SSL WORKAROUND:** Global bypass due to system date issues (see `server.js` line 8):
```javascript
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';  // ⚠️ Security risk
```

---

## 8. Gaps Analysis for Accessibility Features

### 🔴 Critical Gaps

| Gap | Current State | Required Change | Priority |
|-----|---------------|-----------------|----------|
| **User Preferences** | No preferences field | Add `accessibilityPreferences` schema | **P0** |
| **AI Simplification** | No simplification service | Create `simplificationService.js` | **P0** |
| **Preference Endpoints** | No API routes | Add GET/PUT `/api/users/preferences` | **P0** |

### 🟡 Important Gaps

| Gap | Current State | Required Change | Priority |
|-----|---------------|-----------------|----------|
| **Micro-Tasks** | No subtask support in Task model | Add `microTask` field and AI generation | **P1** |
| **Adaptive System Prompts** | Education level only | Add accessibility instructions to prompts | **P1** |
| **Content Adaptation** | Topic content served raw | Add middleware for content transformation | **P1** |

### 🟢 Enhancement Opportunities

| Feature | Current State | Enhancement |
|---------|---------------|-------------|
| Flashcards | SM-2 algorithm | Add gentler difficulty curve option |
| Quizzes | Fixed time limits | User-adjustable time extensions |
| Mind Maps | Visual output | Add text-only alternative |
| Weekly Reports | AI insights | Include accessibility recommendations |

---

## 9. Recommended Implementation Order

### Phase 1: Foundation (User Preferences)
1. Update `User.js` schema with `accessibilityPreferences`
2. Create migration script for existing users
3. Add `GET/PUT /api/users/preferences` endpoints
4. Create `attachPreferences` middleware

### Phase 2: AI Text Simplification
1. Create `services/simplificationService.js`
2. Add `POST /api/ai/simplify` endpoint
3. Modify `vertexAI.js` to include `getAccessibilityInstructions()`
4. Update chat/flashcard/quiz controllers to use preferences

### Phase 3: Micro-Task Generation
1. Update `Task.js` schema with subtask support
2. Create `POST /api/tasks/:id/generate-subtasks` endpoint
3. Add AI prompt for breaking down tasks
4. Update frontend task components

### Phase 4: Adaptive Content Delivery
1. Create content transformation middleware
2. Add content simplification to topic retrieval
3. Implement caching for simplified content
4. Add toggle for original vs. simplified view

---

## 10. Frontend-Backend Integration Points

### New API Calls Required

```javascript
// Preferences Management
await api.get('/users/preferences');
await api.put('/users/preferences', accessibilityPreferences);

// Text Simplification
await api.post('/ai/simplify', { text, level });

// Micro-Task Generation
await api.post(`/tasks/${taskId}/generate-subtasks`, { maxMinutes: 15 });

// Adapted Content
await api.get(`/courses/${cId}/topics/${tId}/content?simplify=true&level=moderate`);
```

### WebSocket Considerations (Future)
For real-time accessibility features like focus mode notifications:
```javascript
// socket.io events
'preferences:updated' - Notify all user devices
'focus:break-reminder' - Pomodoro break notifications
'task:subtask-completed' - Progress celebrations
```

---

## Appendix A: Environment Variables

```env
# Required
MONGODB_URI=mongodb+srv://...
JWT_SECRET=secure-random-string
GOOGLE_CLOUD_PROJECT_ID=gradia-485304
VERTEX_AI_API_KEY=...
STORAGE_BUCKET_NAME=gradia-user-uploads

# Payment
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...

# Frontend
FRONTEND_URL=http://localhost:3000
```

---

## Appendix B: Model Indexes

```javascript
// User
{ email: 1 }, { unique: true }
{ googleId: 1 }, { sparse: true }

// Task
{ userId: 1, dueDate: 1 }
{ userId: 1, status: 1 }

// Flashcard
{ userId: 1, topicId: 1 }
{ userId: 1, nextReviewAt: 1 }  // For spaced repetition queries

// Conversation
{ userId: 1, createdAt: -1 }
{ userId: 1, isArchived: 1 }

// MindMap
{ userId: 1, createdAt: -1 }
```

---

*Generated: 2026-02-08 | Analysis covers: backend/ directory of Gradia 2.0*
