# Product Requirements Document (PRD) - Gradia
## Enhanced Version with Vertex AI Gemini Integration

---

## 1. Product Overview
**Gradia** is an AI-powered educational platform **specially designed for neurodivergent students** (ADHD, dyslexia, autism spectrum, and other learning differences) to help them organize their studies, access course materials, and leverage **Google's Vertex AI Gemini models** for personalized learning. It serves as a central hub for course management, task tracking, performance analytics, and AI-assisted study tools (Chat, Flashcards, Quizzes, Mind Maps) built with neurodivergent-friendly features.

### 1.0.1 Neurodivergent-Friendly Design Philosophy
- **Break Down Information**: Complex topics are automatically broken into digestible chunks
- **Executive Function Support**: Task management, time blocking, and visual progress tracking
- **Multiple Learning Modalities**: Text, visual (mind maps), audio-friendly chat, and interactive quizzes
- **Spaced Repetition**: Flashcards use scientifically-proven spacing algorithm for better retention
- **ADHD Support**: Dopamine-friendly features (badges, progress visualization, short-form content)
- **Accessibility**: High contrast mode, dyslexia-friendly fonts, adjustable text sizes
- **Low Distraction Environment**: Minimal UI clutter, focus modes, customizable notification settings

### 1.1 Infrastructure
- **Cloud Platform**: Google Cloud Platform (GCP)
- **Project ID**: gradia-485304
- **Project Number**: 615695877953
- **Primary Region**: us-central1 (Iowa, USA) - for Vertex AI
- **Storage Region**: us-central1 - for Cloud Storage buckets
- **AI Platform**: Google Vertex AI (Gemini 2.5 models)
- **Budget**: ₹1,10,000 Google Cloud credits (~$1,320 USD)
- **Expected Runway**: 6+ months with moderate growth

### 1.2 Pricing Structure
| Plan | Price/Month | Target Audience | Chat/Day | Flashcards/Day | Quiz/Day | Mind Maps/Day | Weekly Report |
|------|-------------|----------------|----------|----------------|----------|---------------|---------------|
| **Free** | ₹0 | Neurodivergent students (trial), all learners | 10 | 2/week | ❌ | 1/week | Monthly (no AI) |
| **Pro** | ₹249 | Working students, part-time learners | 50 | 5 | 3 | 2 | AI-powered |
| **Student** | ₹399 | Verified neurodivergent students, full-time students* | 150 | 15 | 8 | 5 | Advanced AI |
| **Elite** | ₹499 | Premium users, tutors, educators | 150 | 15 | 8 | 5 | Advanced AI + Priority Support |

**\*Student Plan Verification Requirements:**
- Valid student ID card (school/college)
- Current bonafide certificate
- **OR** Neurodiversity verification (ADHD/dyslexia/autism diagnosis letter or IEP documentation)
- Selfie with ID visible
- Manual admin review (24-48 hour turnaround)

---

## 2. User Roles
### 2.1 Student
- The primary user of the platform.
- Can access dashboards, view courses, track progress, use AI tools, and manage their subscription.
- **Student Plan Eligibility**: Must submit verification documents for ₹399 plan access.

### 2.2 Admin
- Has access to system-wide metrics and verification queues.
- Manages user verification (approve/reject student verification requests).
- Content oversight and moderation.
- Access to analytics dashboard showing platform usage and costs.

---

## 3. Core Functional Requirements

### 3.1 Authentication & User Management
- **Registration**: Users must be able to create an account using Email/Password or Google OAuth (`/api/auth/google`).
  - **Input Validation**: Email format and Password strength (min 8 chars, mixed case, symbols) must be enforced.
- **Login**: Secure login with JWT-based session management.
- **Onboarding Flow**:
  1. New users are redirected to a multi-step onboarding flow.
  2. Users input profile details (Education Level, Goals) and select initial courses/subjects.
  3. Completion redirects to the Payment/Pricing selection.
- **Profile Management**: Users can update their profile information (Name, Email) via the Settings page.

### 3.2 Dashboard & Navigation
- **Central Hub**: Upon login, users land on the Student Dashboard Overview.
- **Dynamic Greeting**: Displays a time-aware greeting (Good Morning/Evening) and the User's Name.
- **Metrics**:
  - **Weekly Progress**: Shows real-time task completion status (0-100%).
  - **Statistics**: Displays "Total Study Time", "Tasks Completed", and "Focus Score".
- **Task Overview**: Lists "Today's Focus" (tasks due today) and valid "Next Up" tasks.
- **Quick Actions**: Users can quickly add a new task directly from the dashboard.
- **Sidebar**: Persistent navigation to Dashboard, Courses, Calendar, AI Tools, Analytics, and Settings.

### 3.3 Course Management
- **Course Library**: Users can view a list of enrolled courses/subjects.
- **Structure**:
  - **Subjects**: Top-level categorization (e.g., Physics, History).
  - **Chapters**: Sub-units within a subject.
  - **Topics**: Granular study items within a chapter.
- **Management**:
  - Users can **Add New Chapters** to a subject.
  - Users can **Add New Topics** to a chapter.
  - Progress is tracked per subject/chapter.
- **File Attachments**:
  - Users can upload study materials (PDFs, DOCX) for each topic.
  - Files are stored in Google Cloud Storage and referenced in MongoDB.
  - Maximum file size: 10MB per file.
  - Allowed formats: PDF, DOCX, TXT, images (JPG, PNG).

### 3.3.1 File Upload & Storage System

#### **Cloud Storage Architecture**
All user files are stored in Google Cloud Storage with the following structure:

```
gradia-user-uploads/
├── users/
│   ├── {userId}/
│   │   ├── profile-picture.jpg
│   │   ├── documents/
│   │   │   ├── {topicId}_notes.pdf
│   │   │   ├── {topicId}_summary.docx
│   │   │   └── {timestamp}_upload.pdf
│   │   └── verification/
│   │       ├── student_id_{timestamp}.jpg
│   │       ├── bonafide_{timestamp}.pdf
│   │       └── selfie_{timestamp}.jpg
├── exports/
│   └── {userId}/
│       ├── flashcards_export_{date}.pdf
│       └── quiz_results_{date}.pdf
└── temp/
    └── {uploadId}.{ext} (auto-deleted after 7 days)
```

#### **File Upload API Endpoints**
```
POST /api/files/upload
POST /api/files/delete/{fileId}
GET /api/files/{fileId}
POST /api/verification/upload
```

#### **Storage Configuration**
- **Bucket Name**: `gradia-user-uploads`
- **Location**: us-central1 (single region)
- **Storage Class**: Standard (frequent access)
- **Access Control**: Uniform (bucket-level)
- **Lifecycle Rules**: 
  - Delete files in `temp/` folder after 7 days
  - Move inactive files (>90 days) to Nearline Storage (optional cost optimization)
- **CORS Configuration**: Enable for frontend file uploads
- **Encryption**: Google-managed encryption keys (default)

#### **File Access Control**
- Users can only access their own files
- Signed URLs with 15-minute expiration for secure downloads
- Admin access for verification document review

---

### 3.4 Study Planner & Calendar
- **Calendar Interface**: Visual monthly/weekly calendar view.
- **Task Management**:
  - **Create Task**: Users click a future date to open a Task Creation Modal.
  - **Blocking**: Clicking past dates does NOT open the creation modal (historical data integrity).
  - **Details**: Tasks include Title, Description, Priority (High/Medium/Low), and optional Subject association.
- **Synchronization**: Tasks created in the Calendar appear on the Dashboard and vice versa.
- **Storage**: Tasks are persisted in database and synced across sessions.

---

## 3.5 AI Study Lab (Vertex AI Gemini Integration)

### **Architecture Overview**
All AI features communicate with Google Vertex AI through a secure backend proxy to protect API credentials and manage user file context.

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│  (JavaScript Fetch API - sends user queries + context)      │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND API (Cloud Run)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  1. Authenticate user (JWT)                          │   │
│  │  2. Check rate limits (based on subscription)        │   │
│  │  3. Fetch user context from MongoDB                  │   │
│  │  4. Download files from Cloud Storage (if needed)    │   │
│  │  5. Extract text from PDFs/DOCX                      │   │
│  │  6. Construct enhanced prompt with context           │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              GOOGLE VERTEX AI (us-central1)                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  gemini-2.5-flash  (Chat, Mind Maps)                 │   │
│  │  gemini-2.5-pro    (Flashcards, Quizzes)             │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
                  Response back to user
```

### **Google Cloud Services Integration**

#### **Vertex AI Configuration**
- **Project ID**: gradia-485304
- **Location**: us-central1 (primary region)
- **Authentication**: Service Account JSON or API Key
- **Models Available**:
  - `gemini-2.5-flash-002` (Chat, Mind Maps, Weekly Reports)
  - `gemini-2.5-pro-002` (Flashcards, Quizzes)

#### **Cloud Storage Integration for AI Context**
When users upload study materials, the AI system:
1. Retrieves file path from MongoDB
2. Downloads file from Cloud Storage using Storage SDK
3. Extracts text content (using libraries like `pdf-parse`, `mammoth`)
4. Includes extracted text in AI prompt as context
5. Caches frequently accessed content in Redis (optional)

**Example Context Enhancement:**
```javascript
// User uploads "biology_chapter3.pdf" to topic
// When user asks "Explain mitosis" in AI Chat:

1. Fetch topic data from MongoDB
2. Check if topic has attached files
3. Download file: gs://gradia-user-uploads/users/user_123/documents/topic_456_notes.pdf
4. Extract text: "Cell division occurs through mitosis... [2000 words]"
5. Construct prompt:
   """
   Context from user's notes:
   [First 2000 characters of extracted text]
   
   User question: Explain mitosis
   
   Provide answer based on both your knowledge and the user's notes above.
   """
6. Send to Vertex AI
```

### **Model Selection Strategy**

| Feature | Model | Cost per Use | Reasoning |
|---------|-------|--------------|-----------|
| **AI Chat** | `gemini-2.5-flash` | ₹0.004 | Fast responses, cost-effective for conversational queries |
| **Flashcards** | `gemini-2.5-pro` | ₹0.35 | Superior content generation with structured output |
| **Quizzes/Test Mode** | `gemini-2.5-pro` | ₹0.65 | Complex reasoning for diverse question generation |
| **Mind Maps** | `gemini-2.5-flash` | ₹0.005 | Balanced performance for concept mapping |
| **Weekly Reports** | `gemini-2.5-flash` | ₹0.06 | Analysis of user data and personalized insights |

---

### **3.5.1 AI Chat** (`Ai Study Lb-Chat.html`)

#### **Functionality**
- **Context-Aware Conversations**: Users can select a specific Chapter/Topic or Upload a Document (PDF/DOCX) as context.
- **Streaming Responses**: Real-time token streaming for natural conversation feel.
- **Chat History**: Preserved across sessions with conversation threading.

#### **API Endpoint**
```
POST /api/ai/chat
```

#### **Request Payload**
```json
{
  "message": "Explain photosynthesis in simple terms",
  "context": {
    "type": "topic|chapter|document",
    "id": "topic_123",
    "content": "optional extracted text from document"
  },
  "conversationHistory": [
    {"role": "user", "content": "..."},
    {"role": "model", "content": "..."}
  ]
}
```

#### **Backend Implementation Requirements**
1. **Vertex AI Client Initialization**:
   ```javascript
   const {VertexAI} = require('@google-cloud/vertexai');
   const vertex_ai = new VertexAI({
     project: 'your-project-id',
     location: 'us-central1'
   });
   const model = 'gemini-2.5-flash';
   ```

2. **System Prompt** (to be injected by backend):
   ```
   You are Gradia AI, an intelligent study assistant specializing in educational content.
   
   Your role is to:
   - Provide clear, accurate explanations tailored to the student's education level
   - Break down complex concepts into digestible parts
   - Use analogies and examples when helpful
   - Encourage critical thinking with follow-up questions
   - Cite sources when discussing factual information
   
   Context provided: {context_type} - {context_title}
   Student's education level: {user_education_level}
   
   Additional context content:
   {context_content}
   ```

3. **Response Streaming**: Implement Server-Sent Events (SSE) for real-time token delivery.

#### **Frontend Requirements**
- Display typing indicator while streaming
- Markdown rendering for formatted responses
- Code syntax highlighting for programming topics
- LaTeX rendering for mathematical equations (use KaTeX or MathJax)

---

### **3.5.2 AI Flashcards** (`Ai Study Lab-Flashcards.html`)

#### **Functionality**
- **Smart Generation**: AI creates flashcards from selected topics/chapters.
- **Adaptive Difficulty**: Generates cards matching user's education level.
- **Spaced Repetition**: Track mastery levels (New, Learning, Mastered).
- **Export Options**: Allow download as Anki-compatible CSV or PDF.

#### **API Endpoint**
```
POST /api/ai/flashcards/generate
```

#### **Request Payload**
```json
{
  "topicId": "topic_456",
  "topicTitle": "Cell Division - Mitosis",
  "numberOfCards": 10,
  "difficulty": "intermediate",
  "educationLevel": "high_school"
}
```

#### **Response Format**
```json
{
  "flashcards": [
    {
      "id": "fc_001",
      "front": "What are the four phases of mitosis?",
      "back": "Prophase, Metaphase, Anaphase, and Telophase (PMAT)",
      "difficulty": "medium",
      "tags": ["cell_biology", "mitosis"]
    }
  ]
}
```

#### **Backend System Prompt**
```
You are a flashcard generation expert for Gradia.

Generate {count} flashcards for the topic: "{topic_title}"
Education level: {education_level}
Difficulty: {difficulty}

Requirements:
1. Create clear, concise questions (front of card)
2. Provide accurate, complete answers (back of card)
3. Cover key concepts, definitions, and important details
4. Vary question types: definitions, explanations, comparisons, applications
5. Ensure factual accuracy - cite sources if specific facts are used
6. Use appropriate terminology for the education level

Return ONLY a valid JSON array in this exact format:
[
  {
    "front": "question here",
    "back": "answer here",
    "difficulty": "easy|medium|hard"
  }
]

Do not include any markdown formatting, explanations, or text outside the JSON array.
```

#### **Frontend Requirements**
- Flip animation for card interactions
- Swipe gestures for mobile (Known/Learning classification)
- Progress tracker showing mastery distribution
- Study session timer and statistics

---

### **3.5.3 AI Test Mode / Quizzes** (`Ai Study Lab-Test Mode.html`)

#### **Functionality**
- **Custom Quiz Builder**: Users configure Subject, Topic, Difficulty, Number of Questions (5-30).
- **Question Types**: Multiple Choice, True/False, Short Answer.
- **Instant Feedback**: Show correct/incorrect immediately or at the end (user preference).
- **Performance Analytics**: Track scores over time per topic.

#### **API Endpoint**
```
POST /api/ai/quiz/generate
```

#### **Request Payload**
```json
{
  "subject": "Physics",
  "topicId": "topic_789",
  "topicTitle": "Newton's Laws of Motion",
  "numberOfQuestions": 15,
  "difficulty": "hard",
  "questionTypes": ["multiple_choice", "true_false"],
  "educationLevel": "college"
}
```

#### **Response Format**
```json
{
  "quiz": {
    "id": "quiz_001",
    "title": "Newton's Laws of Motion - Advanced Quiz",
    "questions": [
      {
        "id": "q1",
        "type": "multiple_choice",
        "question": "A 5kg object experiences a net force of 20N. What is its acceleration?",
        "options": [
          "2 m/s²",
          "4 m/s²",
          "10 m/s²",
          "25 m/s²"
        ],
        "correctAnswer": 1,
        "explanation": "Using F = ma, acceleration = F/m = 20N / 5kg = 4 m/s²"
      }
    ]
  }
}
```

#### **Backend System Prompt**
```
You are a quiz generation expert for Gradia's Test Mode.

Create {count} {difficulty} difficulty questions about: "{topic_title}"
Subject: {subject}
Education level: {education_level}
Question types: {question_types}

Requirements:
1. Ensure questions are challenging but fair for the specified difficulty
2. For multiple choice: provide 4 options with only 1 correct answer
3. Avoid obvious/trick questions - test genuine understanding
4. Include brief explanations for correct answers
5. Cover diverse aspects of the topic
6. Ensure factual accuracy - cite formulas/principles where applicable

Return ONLY a valid JSON array in this exact format:
[
  {
    "type": "multiple_choice|true_false|short_answer",
    "question": "question text",
    "options": ["option1", "option2", "option3", "option4"],
    "correctAnswer": 0,
    "explanation": "why this is correct"
  }
]

For true/false questions, use options: ["True", "False"] with correctAnswer as 0 or 1.

Do not include markdown, explanations, or text outside the JSON array.
```

#### **Frontend Requirements**
- Timer display (optional countdown mode)
- Question navigator (jump to any question)
- Review mode: highlight correct/incorrect answers with explanations
- Score summary with performance breakdown by difficulty

---

### **3.5.4 AI Mind Maps** (`Ai Study Lab- Mind Map.html`)

#### **Functionality**
- **Visual Concept Mapping**: Generate hierarchical mind maps from topics.
- **Interactive Nodes**: Click nodes to expand sub-concepts or see definitions.
- **Export Options**: Save as PNG/SVG or JSON for future editing.

#### **API Endpoint**
```
POST /api/ai/mindmap/generate
```

#### **Request Payload**
```json
{
  "topicId": "topic_999",
  "topicTitle": "World War II",
  "depth": 3
}
```

#### **Response Format**
```json
{
  "mindmap": {
    "central": "World War II",
    "nodes": [
      {
        "id": "n1",
        "label": "Causes",
        "children": [
          {"id": "n1_1", "label": "Treaty of Versailles"},
          {"id": "n1_2", "label": "Economic Depression"}
        ]
      },
      {
        "id": "n2",
        "label": "Major Events",
        "children": [...]
      }
    ]
  }
}
```

#### **Backend System Prompt**
```
You are a mind map generation specialist for Gradia.

Create a hierarchical mind map for: "{topic_title}"
Depth: {depth} levels

Requirements:
1. Start with the central topic
2. Identify 4-6 main branches (key aspects/themes)
3. For each branch, create {depth-1} levels of sub-concepts
4. Use clear, concise labels (2-5 words per node)
5. Ensure logical hierarchy and relationships
6. Cover breadth and depth of the topic

Return ONLY a valid JSON in this exact format:
{
  "central": "central topic",
  "branches": [
    {
      "label": "main branch",
      "subnodes": [
        {
          "label": "sub-concept",
          "subnodes": [...]
        }
      ]
    }
  ]
}

Do not include markdown or explanatory text.
```

#### **Frontend Requirements**
- Interactive D3.js or Cytoscape.js visualization
- Zoom and pan controls
- Collapsible/expandable nodes
- Color-coding by branch

---

### **3.5.5 Weekly AI Report & Insights**

#### **Functionality**
- **Automated Generation**: Every Sunday at 9 PM, generate personalized weekly report.
- **Analysis Includes**:
  - Tasks completed vs. planned
  - Study hours per subject
  - Quiz performance trends
  - Weak topics identification
  - AI-powered study suggestions for next week
- **Access Control**:
  - Free users: See basic stats (no AI insights)
  - Pro/Student/Elite users: Full AI-powered analysis and recommendations

#### **API Endpoint**
```
POST /api/ai/reports/generate-weekly
GET /api/reports/weekly/{reportId}
```

#### **Request Payload**
```json
{
  "userId": "user_123",
  "weekStartDate": "2026-01-20",
  "weekEndDate": "2026-01-26"
}
```

#### **System Prompt**
```
Analyze this student's weekly performance and provide actionable insights:

Weekly Data:
- Tasks Completed: {tasksCompleted}/{tasksPlanned}
- Study Hours: {studyHours} hours (Goal: {goalHours} hours)
- Quiz Average: {avgQuizScore}%
- Subjects Studied: {subjects}
- Strong Topics: {strongTopics}
- Weak Topics: {weakTopics}

Provide:
1. Performance Summary (2-3 sentences)
2. Top 3 Achievements
3. Areas for Improvement (specific and actionable)
4. Study Plan Suggestions for Next Week
5. Motivational Message

Keep tone encouraging, specific, and student-friendly.
```

---

## 3.6 Student Verification System

### **3.6.1 Verification Requirement**
Users who select the **Student Plan (₹399)** must complete a manual verification process to prove student status.

### **3.6.2 Verification Flow**

```
User clicks "Upgrade to Student Plan"
  ↓
System checks if user is already verified
  ↓ (Not verified)
Shows verification modal: "Upload Documents"
  ↓
User uploads 3 required documents:
  1. Student ID Card (clear photo showing name, institution, validity)
  2. Bonafide Certificate (recent, from school/college)
  3. Current Selfie (holding student ID card)
  ↓
Files uploaded to Cloud Storage: /users/{userId}/verification/
  ↓
Verification request created in MongoDB (status: "pending")
  ↓
Admin receives notification (email/dashboard alert)
  ↓
Admin reviews documents in Admin Dashboard
  ↓
Admin decision: Approve / Reject (with notes)
  ↓
User receives email notification
  ↓ (If approved)
User can now purchase Student Plan at ₹399
```

### **3.6.3 API Endpoints**

```
POST /api/verification/submit-student
GET /api/verification/status
GET /api/admin/verifications/pending (Admin only)
POST /api/admin/verifications/approve/{id} (Admin only)
POST /api/admin/verifications/reject/{id} (Admin only)
```

### **3.6.4 Verification Document Requirements**

| Document | Format | Max Size | Validation |
|----------|--------|----------|------------|
| Student ID Card | JPG, PNG, PDF | 5MB | Must show institution name, student name, photo, validity date |
| Bonafide Certificate | JPG, PNG, PDF | 5MB | Issued within last 6 months, official letterhead |
| Selfie with ID | JPG, PNG | 3MB | Face clearly visible, ID card readable |

### **3.6.5 MongoDB Schema - Verifications Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  type: String ('student', 'educator'), // Future: educator verification
  documents: [
    {
      type: String, // 'studentId', 'bonafide', 'selfie'
      storagePath: String, // gs://gradia-user-uploads/users/{userId}/verification/...
      uploadedAt: Date
    }
  ],
  status: String ('pending', 'approved', 'rejected'),
  reviewedBy: ObjectId (ref: Admins),
  reviewNotes: String,
  reviewedAt: Date,
  submittedAt: Date,
  expiryDate: Date // Verification valid for 1 year
}
```

### **3.6.6 Admin Dashboard Features**
- **Verification Queue**: List of pending verifications with document previews
- **Document Viewer**: Click to view uploaded documents (signed URLs with 15min expiration)
- **Quick Actions**: Approve/Reject buttons with optional notes
- **Statistics**: Total verifications (pending/approved/rejected), average review time

---

## 3.7 Payment & Subscription Management (Razorpay Integration)

### **3.7.1 Payment Flow**

```
User selects plan (Pro/Student/Elite)
  ↓
Frontend calls: POST /api/payment/create-order
  ↓
Backend creates Razorpay order
  ↓
Returns orderId to frontend
  ↓
Frontend opens Razorpay Checkout modal
  ↓
User completes payment (UPI/Card/NetBanking/Wallet)
  ↓
Razorpay processes payment
  ↓
Razorpay sends webhook to: POST /api/payment/webhook
  ↓
Backend verifies webhook signature
  ↓
Updates user subscription in MongoDB
  ↓
Sends confirmation email to user
  ↓
User gains access to plan features immediately
```

### **3.7.2 Razorpay Setup Requirements**

#### **External Configuration**
1. Create account at https://razorpay.com
2. Complete KYC verification (Aadhaar + PAN)
3. Get API credentials:
   - `RAZORPAY_KEY_ID` (public key for frontend)
   - `RAZORPAY_KEY_SECRET` (private key for backend)
4. Set up webhook URL: `https://api.gradia.app/api/payment/webhook`
5. Generate webhook secret for signature verification

#### **Store Credentials in Google Cloud Secret Manager**
```bash
# Create secrets
gcloud secrets create RAZORPAY_KEY_ID --data-file=- 
gcloud secrets create RAZORPAY_KEY_SECRET --data-file=-
gcloud secrets create RAZORPAY_WEBHOOK_SECRET --data-file=-
```

### **3.7.3 API Endpoints**

```
POST /api/payment/create-order
POST /api/payment/verify
POST /api/payment/webhook (Razorpay → Backend)
GET /api/subscription/status
POST /api/subscription/cancel
GET /api/subscription/invoices
```

### **3.7.4 Payment Integration Code Structure**

#### **Backend: Create Order**
```javascript
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

router.post('/payment/create-order', authenticateToken, async (req, res) => {
  const { plan } = req.body; // 'pro', 'student', 'elite'
  
  const planPrices = {
    pro: 24900,      // ₹249 = 24900 paise
    student: 39900,  // ₹399 = 39900 paise
    elite: 49900     // ₹499 = 49900 paise
  };
  
  const options = {
    amount: planPrices[plan],
    currency: "INR",
    receipt: `order_${Date.now()}_${req.user.id}`,
    notes: {
      userId: req.user.id,
      plan: plan
    }
  };
  
  const order = await razorpay.orders.create(options);
  res.json({ orderId: order.id, amount: order.amount });
});
```

#### **Backend: Webhook Handler**
```javascript
const crypto = require('crypto');

router.post('/payment/webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const body = req.body.toString();
  
  // Verify webhook authenticity
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest('hex');
  
  if (signature !== expectedSignature) {
    return res.status(400).send('Invalid signature');
  }
  
  const event = JSON.parse(body);
  
  if (event.event === 'payment.captured') {
    const payment = event.payload.payment.entity;
    const userId = payment.notes.userId;
    const plan = payment.notes.plan;
    
    // Update user subscription
    await User.findByIdAndUpdate(userId, {
      'subscription.plan': plan,
      'subscription.status': 'active',
      'subscription.startDate': new Date(),
      'subscription.endDate': new Date(Date.now() + 30*24*60*60*1000), // 30 days
      'subscription.razorpayPaymentId': payment.id
    });
    
    // Send confirmation email
    await sendEmail({
      to: user.email,
      subject: `Welcome to Gradia ${plan.toUpperCase()} Plan! 🎉`,
      body: `Your subscription is now active. Enjoy unlimited AI-powered learning!`
    });
  }
  
  res.status(200).send('OK');
});
```

#### **Frontend: Razorpay Checkout**
```javascript
async function initiatePayment(plan) {
  // Step 1: Create order
  const response = await fetch('/api/payment/create-order', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ plan })
  });
  
  const { orderId, amount } = await response.json();
  
  // Step 2: Open Razorpay Checkout
  const options = {
    key: 'rzp_live_xxxxxxxx', // Public key (from env)
    amount: amount,
    currency: 'INR',
    name: 'Gradia',
    description: `${plan.toUpperCase()} Plan Subscription`,
    order_id: orderId,
    handler: function (response) {
      // Payment successful
      verifyPayment(response.razorpay_payment_id, response.razorpay_order_id, response.razorpay_signature);
    },
    prefill: {
      name: currentUser.name,
      email: currentUser.email
    },
    theme: {
      color: '#135bec' // Gradia primary color
    }
  };
  
  const rzp = new Razorpay(options);
  rzp.open();
}
```

### **3.7.5 Subscription Management Features**
- **Auto-renewal**: Optional recurring billing (future enhancement)
- **Cancellation**: Users can cancel anytime (access until period ends)
- **Upgrade/Downgrade**: Pro-rated billing for plan changes
- **Invoice History**: Download past invoices as PDF
- **Payment Methods**: Support UPI, Cards, Net Banking, Wallets (via Razorpay)

---

## 3.8 Progress & Analytics
- **Visual Reports**: Dedicated dashboard for deep dives.
- **Charts**:
  - **Activity Heatmap**: Visual representation of study intensity over time.
  - **Subject Performance**: Radar or Bar charts showing strength/weakness per subject.
  - **AI Tool Usage**: Track time spent in Chat, Flashcards, Quizzes.
- **Data Integrity**: All charts must render real user data (0 tasks = 0% progress), avoiding "fake" placeholders.

---

## 3.7 Payments & Subscription
- **Currency**: INR (₹).
- **Plans**:
  1. **Gradia Pro (₹299/mo)**:
     - 100 AI Chat messages/day
     - 50 Flashcards/day
     - 20 Quiz questions/day
     - 5 Mind Maps/day
     - Priority Support
  2. **Gradia Elite (₹999/mo)**:
     - Unlimited AI Chat
     - Unlimited Flashcards
     - Unlimited Quizzes
     - Unlimited Mind Maps
     - Advanced AI Models (Gemini 2.5 Pro for all features)
     - 24/7 Support
- **Checkout Flow**:
  - User selects a plan on pricing page.
  - **Interactive Summary**: Changing the plan radio button immediately updates the Order Summary (Subtotal, Tax, Total).
  - **Payment Gateway**: Integration with Razorpay (UPI, Card, Net Banking).

---

## 4. Technical Implementation Requirements

### 4.1 Frontend
- **Framework**: HTML5, Vanilla JavaScript (ES6+), TailwindCSS.
- **State Management**: Use `localStorage` for lightweight persistence (tokens, temporary state) but rely on API for core data.
- **Responsive Design**: All UI components must be fully responsive (Mobile/Tablet/Desktop).

### 4.2 Backend (Node.js/Express)

#### **Required Dependencies**
```json
{
  "dependencies": {
    "@google-cloud/vertexai": "^1.0.0",
    "express": "^4.18.0",
    "jsonwebtoken": "^9.0.0",
    "bcrypt": "^5.1.0",
    "dotenv": "^16.0.0",
    "mongoose": "^7.0.0",
    "express-validator": "^7.0.0",
    "cors": "^2.8.5"
  }
}
```

#### **Environment Variables**
```
# Google Cloud / Vertex AI Configuration
GOOGLE_CLOUD_PROJECT_ID=gradia-485304
GOOGLE_CLOUD_PROJECT_NUMBER=615695877953
GOOGLE_CLOUD_LOCATION=us-central1
VERTEX_AI_API_KEY=your-api-key-here

# Alternative: Service Account (if using SDK authentication)
# GOOGLE_APPLICATION_CREDENTIALS=/path/to/gradia-service-account.json

# Cloud Storage
STORAGE_BUCKET_NAME=gradia-user-uploads

# Application Secrets (Store in Secret Manager for production)
JWT_SECRET=your-secret-key
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gradia

# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_live_xxxxxxxx
RAZORPAY_KEY_SECRET=your-razorpay-secret
RAZORPAY_WEBHOOK_SECRET=webhook-secret-key
```

#### **API Endpoints Summary**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/google` | POST | Google OAuth |
| `/api/courses/*` | GET/POST/PUT | Course CRUD |
| `/api/tasks/*` | GET/POST/PUT | Task management |
| `/api/files/upload` | POST | Upload study materials to Cloud Storage |
| `/api/files/{fileId}` | GET/DELETE | Download or delete user files |
| `/api/verification/submit-student` | POST | Submit student verification documents |
| `/api/verification/status` | GET | Check verification status |
| `/api/admin/verifications/pending` | GET | List pending verifications (Admin) |
| `/api/admin/verifications/approve/{id}` | POST | Approve verification (Admin) |
| `/api/admin/verifications/reject/{id}` | POST | Reject verification (Admin) |
| `/api/payment/create-order` | POST | Create Razorpay payment order |
| `/api/payment/webhook` | POST | Razorpay webhook handler |
| `/api/subscription/status` | GET | Get current subscription details |
| `/api/subscription/cancel` | POST | Cancel subscription |
| `/api/ai/chat` | POST | AI Chat with Gemini Flash |
| `/api/ai/flashcards/generate` | POST | Generate flashcards (Gemini Pro) |
| `/api/ai/quiz/generate` | POST | Generate quizzes (Gemini Pro) |
| `/api/ai/mindmap/generate` | POST | Generate mind maps (Gemini Flash) |
| `/api/ai/reports/generate-weekly` | POST | Generate weekly AI report (Gemini Flash) |

#### **Rate Limiting**
Implement rate limiting based on subscription tier and reset daily at midnight IST:

| Feature | Free | Pro (₹249) | Student (₹399) | Elite (₹499) |
|---------|------|------------|----------------|--------------|
| **Chat Messages** | 10/day | 50/day | 150/day | 150/day |
| **Flashcard Generations** | 2/week | 5/day | 15/day | 15/day |
| **Quiz Generations** | ❌ Denied | 3/day | 8/day | 8/day |
| **Mind Maps** | 1/week | 2/day | 5/day | 5/day |
| **Weekly Reports** | Basic (no AI) | AI-powered | Advanced AI | Advanced AI |

**Implementation**:
```javascript
// Middleware: checkRateLimit.js
async function checkRateLimit(req, res, next) {
  const userId = req.user.id;
  const feature = req.params.feature; // 'chat', 'flashcards', 'quiz', 'mindmap'
  
  const user = await User.findById(userId);
  const plan = user.subscription.plan; // 'free', 'pro', 'student', 'elite'
  
  const limits = {
    free: { chat: 10, flashcards: 0.29, quiz: 0, mindmap: 0.14 }, // per day
    pro: { chat: 50, flashcards: 5, quiz: 3, mindmap: 2 },
    student: { chat: 150, flashcards: 15, quiz: 8, mindmap: 5 },
    elite: { chat: 150, flashcards: 15, quiz: 8, mindmap: 5 }
  };
  
  // Check if user's daily count exceeds limit
  const today = new Date().setHours(0, 0, 0, 0);
  if (user.aiUsage[feature].resetDate < today) {
    // Reset counter for new day
    user.aiUsage[feature].daily = 0;
    user.aiUsage[feature].resetDate = today;
  }
  
  if (user.aiUsage[feature].daily >= limits[plan][feature]) {
    return res.status(429).json({
      error: 'Daily limit reached',
      message: `You've reached your daily ${feature} limit. Upgrade to continue.`,
      upgradeUrl: '/pricing'
    });
  }
  
  // Increment counter
  user.aiUsage[feature].daily++;
  await user.save();
  
  next();
}
```

#### **Error Handling**
All AI endpoints must handle:
- Vertex AI API errors (quota exceeded, model unavailable)
- Invalid JSON responses from AI
- Network timeouts
- Authentication failures

Return user-friendly error messages:
```json
{
  "success": false,
  "error": "AI service temporarily unavailable. Please try again in a moment.",
  "code": "AI_SERVICE_ERROR"
}
```

### 4.3 Security
- **API Authentication**: All API requests must include `Authorization: Bearer <JWT_TOKEN>` header.
- **Service Account**: Store Google Cloud service account credentials securely (never expose in frontend).
- **Input Validation**: Sanitize all user inputs to prevent injection attacks.
- **CORS**: Configure properly to allow only trusted frontend origins.

### 4.4 Database Schema (MongoDB)

#### **Users Collection**
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  password: String (hashed),
  name: String,
  profilePicture: String, // Cloud Storage URL
  educationLevel: String,
  subscription: {
    plan: String ('free', 'pro', 'student', 'elite'),
    startDate: Date,
    endDate: Date,
    status: String ('active', 'expired', 'cancelled'),
    razorpayPaymentId: String,
    razorpayOrderId: String,
    razorpaySubscriptionId: String // For recurring payments
  },
  verification: {
    isVerified: Boolean (default: false),
    verifiedAt: Date,
    expiryDate: Date, // Verification expires after 1 year
    verificationId: ObjectId (ref: Verifications)
  },
  aiUsage: {
    chat: { daily: Number, resetDate: Date },
    flashcards: { daily: Number, resetDate: Date },
    quizzes: { daily: Number, resetDate: Date },
    mindmaps: { daily: Number, resetDate: Date },
    reports: { weekly: Number, resetDate: Date }
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### **Courses Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  title: String,
  subjects: [
    {
      _id: ObjectId,
      name: String,
      chapters: [
        {
          _id: ObjectId,
          title: String,
          topics: [
            {
              _id: ObjectId,
              title: String,
              content: String,
              completed: Boolean,
              attachedFiles: [ // User-uploaded study materials
                {
                  _id: ObjectId,
                  filename: String,
                  storagePath: String, // gs://gradia-user-uploads/...
                  fileType: String, // 'pdf', 'docx', 'txt', 'image'
                  fileSize: Number, // bytes
                  uploadedAt: Date
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

#### **Flashcards Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  topicId: ObjectId,
  front: String,
  back: String,
  masteryLevel: String ('new', 'learning', 'mastered'),
  reviewCount: Number,
  lastReviewed: Date,
  createdAt: Date
}
```

#### **Quizzes Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  topicId: ObjectId,
  questions: Array,
  score: Number,
  completedAt: Date,
  timeSpent: Number (seconds)
}
```

#### **Verifications Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  type: String ('student', 'educator'),
  documents: [
    {
      type: String, // 'studentId', 'bonafide', 'selfie'
      storagePath: String, // gs://gradia-user-uploads/users/{userId}/verification/...
      uploadedAt: Date
    }
  ],
  status: String ('pending', 'approved', 'rejected'),
  reviewedBy: ObjectId (ref: Admins),
  reviewNotes: String,
  reviewedAt: Date,
  submittedAt: Date,
  expiryDate: Date, // Verification valid for 1 year
  createdAt: Date
}
```

#### **Payments Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  plan: String ('pro', 'student', 'elite'),
  amount: Number, // in paise
  currency: String ('INR'),
  status: String ('created', 'captured', 'failed'),
  createdAt: Date,
  completedAt: Date
}
```

#### **WeeklyReports Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  weekStartDate: Date,
  weekEndDate: Date,
  metrics: {
    tasksCompleted: Number,
    tasksPlanned: Number,
    studyHours: Number,
    avgQuizScore: Number,
    subjectsStudied: [String],
    strongTopics: [String],
    weakTopics: [String]
  },
  aiInsights: {
    summary: String,
    achievements: [String],
    improvements: [String],
    suggestions: [String],
    motivationalMessage: String
  },
  generatedAt: Date
}
```

#### **Admins Collection**
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  password: String (hashed),
  name: String,
  role: String ('super_admin', 'moderator'),
  permissions: {
    approveVerifications: Boolean,
    viewAnalytics: Boolean,
    manageUsers: Boolean,
    accessFinancials: Boolean
  },
  createdAt: Date,
  lastLogin: Date
}
```

---

## 5. Non-Functional Requirements

### 5.1 Performance
- **Dashboard load time**: < 2 seconds.
- **File Upload**: 
  - Upload to Cloud Storage: < 3 seconds for 5MB file
  - Download with signed URLs: < 2 seconds
- **AI response latency**:
  - Chat: First token < 1 second.
  - Flashcard generation: < 5 seconds.
  - Quiz generation: < 8 seconds.
  - Mind map generation: < 4 seconds.
  - Weekly report: < 10 seconds (background job).
- **Caching**: Implement Redis for frequently requested AI content (e.g., popular topics).
- **CDN**: Use Cloud CDN for static assets (images, CSS, JS).

### 5.2 Reliability
- **Uptime**: 99.5% availability.
- **Task Synchronization**: Calendar ↔ Dashboard must be accurate within 1 second.
- **AI Fallback**: If Gemini API fails, show cached responses or graceful error messages.
- **Payment Reliability**: Razorpay webhook retries (automatic on their end).
- **File Storage**: 99.9% durability (Google Cloud Storage SLA).
- **Backup**: Daily MongoDB backups (Atlas automated backups).

### 5.3 Scalability
- **Concurrent Users**: Support 1000+ simultaneous users.
- **Database Indexing**: Index frequently queried fields (userId, topicId).

### 5.4 Usability
- **Onboarding**: New users must complete "Sign Up → Onboarding → Payment" without dead ends.
- **Accessibility**: WCAG 2.1 Level AA compliance (keyboard navigation, screen reader support).

---

## 6. Development Roadmap

### Phase 1: Core Infrastructure (Weeks 1-2)
- Set up Google Cloud project (gradia-485304) and enable all APIs.
- Configure Cloud Storage bucket (gradia-user-uploads) with lifecycle rules.
- Set up Secret Manager for credentials.
- Initialize Vertex AI with us-central1 region.
- Implement authentication (JWT + Google OAuth) and database schemas.
- Create basic dashboard and navigation.

### Phase 2: File Management & Storage (Week 3)
- Implement file upload system to Cloud Storage.
- Build file management UI (upload, view, delete).
- Create signed URL generation for secure downloads.
- Add file attachments to topics/chapters.

### Phase 3: Course Management & Calendar (Week 4)
- Build course hierarchy (Subject → Chapter → Topic).
- Implement task management and calendar.
- Add file context to topics.

### Phase 4: AI Study Lab (Weeks 5-8)
- Integrate Gemini Flash for Chat with file context (Week 5).
- Implement Flashcard generation with Gemini Pro (Week 6).
- Build Quiz/Test Mode (Week 7).
- Create Mind Map visualization (Week 8).
- Add Weekly Report generation.

### Phase 5: Verification System (Week 9)
- Build student verification upload UI.
- Create admin dashboard for verification review.
- Implement approve/reject workflow.
- Add email notifications.

### Phase 6: Payments & Subscriptions (Week 10)
- Integrate Razorpay for payments.
- Build pricing page with plan selection.
- Implement webhook handling for payment confirmation.
- Add subscription management (view, cancel).
- Implement rate limiting middleware.

### Phase 7: Analytics & Reports (Week 11)
- Implement progress tracking and charts.
- Build analytics dashboard.
- Create weekly report automation (cron job).
- Add admin analytics for platform usage.

### Phase 8: Testing & Launch (Week 12)
- Load testing and performance optimization.
- Security audit (file uploads, payments, API).
- Beta user testing.
- Production deployment to Cloud Run.
- DNS configuration and SSL setup.

---

## 7. Success Metrics
- **User Engagement**: 70% of users interact with AI tools within first week.
- **Conversion Rate**: 15% free → paid conversion within 30 days.
- **AI Response Quality**: < 5% negative feedback on AI-generated content.
- **Retention**: 60% monthly active user retention.

---

## 8. Constraints & Risks

### 8.1 Constraints

#### **Budget**
- **Total Credits**: ₹1,10,000 (~$1,320 USD) Google Cloud credits
- **Expected Runway**: 6+ months with moderate growth
- **Monthly Budget Target**: ₹18,000/month average

#### **Cost Breakdown (Estimated at 200-300 users)**
| Service | Monthly Cost (INR) |
|---------|-------------------|
| Vertex AI (Gemini models) | ₹10,000-15,000 |
| Cloud Storage | ₹80-150 |
| Cloud Run (Backend hosting) | ₹300-500 |
| MongoDB Atlas | ₹0-2,075 (Free → M10) |
| Additional Services (Email, Logging) | ₹800-1,000 |
| **Total** | **₹13,000-18,000/month** |

**Revenue Target**: ₹40,000-50,000/month (to achieve 60-70% profit margin)

#### **Timeline**
- **MVP Launch**: 12 weeks from start
- **Beta Testing**: Week 11-12
- **Public Launch**: Week 13
- **Break-even**: Estimated 50-75 paid subscribers (Month 2-3)

#### **Technical Constraints**
- **Region Lock**: us-central1 for Vertex AI (all models available)
- **File Size Limits**: 10MB per file upload
- **Rate Limits**: Based on subscription tier (see Section 4.2)
- **Storage Quota**: Start with 100GB, scale as needed

### 8.2 Risks
| Risk | Impact | Mitigation Strategy |
|------|--------|---------------------|
| Vertex AI quota limits | HIGH | Implement aggressive caching, monitor usage dashboards, set up budget alerts |
| AI hallucinations in educational content | MEDIUM | Add fact-checking layer, allow user reports, include disclaimers |
| Payment gateway failures | HIGH | Test Razorpay thoroughly, implement retry logic, show clear error messages |
| Poor AI response quality | MEDIUM | Extensive prompt engineering, A/B testing prompts, collect user feedback |
| File storage costs exceed budget | MEDIUM | Implement strict file size limits, lifecycle rules for old files, compression |
| Student verification fraud | LOW | Manual review by admins, expire verifications after 1 year, random audits |
| MongoDB Atlas free tier exhaustion | LOW | Monitor database size, upgrade to M10 plan when needed, optimize queries |
| User churn after free trial | HIGH | Excellent onboarding, demonstrate value quickly, offer first-purchase discount |
| Competitor copying features | MEDIUM | Focus on execution quality, build community, patent/trademark where possible |

### 8.3 Success Criteria
- **Month 1**: 100 registered users, 20 paid subscriptions
- **Month 3**: 300 users, 80 paid subscriptions, break-even
- **Month 6**: 700 users, 250 paid subscriptions, ₹60K+ profit/month
- **User Satisfaction**: 4.5+ star average rating, <10% churn rate
- **AI Quality**: <5% negative feedback on AI responses

---

## Appendix A: Example API Usage

### Chat Request Example
```bash
curl -X POST https://api.gradia.app/api/ai/chat \
  -H "Authorization: Bearer eyJhbGc..." \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Explain the Krebs cycle step by step",
    "context": {
      "type": "topic",
      "id": "topic_biochem_krebs",
      "content": "The Krebs cycle is a series of chemical reactions..."
    }
  }'
```

### Flashcard Generation Example
```bash
curl -X POST https://api.gradia.app/api/ai/flashcards/generate \
  -H "Authorization: Bearer eyJhbGc..." \
  -H "Content-Type: application/json" \
  -d '{
    "topicId": "topic_history_ww2",
    "topicTitle": "World War II - European Theater",
    "numberOfCards": 15,
    "difficulty": "intermediate",
    "educationLevel": "high_school"
  }'
```

---

## Appendix B: Prompt Engineering Best Practices

### For Consistent JSON Output
1. **Always specify**: "Return ONLY a valid JSON [object/array]"
2. **Provide exact format**: Show the structure in the prompt
3. **Forbid extras**: "Do not include markdown, explanations, or any text outside the JSON"
4. **Validate**: Parse response and handle malformed JSON gracefully

### For Educational Accuracy
1. **Specify level**: Always include education level in prompts
2. **Fact-check directive**: "Ensure factual accuracy - cite sources"
3. **Avoid speculation**: "Only provide information you are confident about"
4. **Encourage citations**: For scientific/historical facts

---

## Appendix C: Google Cloud Console Setup Checklist

### Required APIs to Enable
1. ✅ Vertex AI API
2. ✅ Cloud Storage API
3. ✅ Secret Manager API
4. ✅ Cloud Run API (or App Engine Admin API)
5. ✅ Cloud Build API
6. ✅ Cloud Logging API
7. ✅ Cloud Monitoring API
8. ✅ IAM API

### Initial Setup Steps
1. **Create Project**: gradia-485304 (already created)
2. **Enable Billing**: Link ₹1,10,000 credit account
3. **Set Budget Alerts**: ₹9K, ₹14K, ₹18K monthly thresholds
4. **Create Storage Bucket**: `gradia-user-uploads` in us-central1
5. **Set Lifecycle Rules**: Auto-delete temp files after 7 days
6. **Create Service Account**: `gradia-backend-service@gradia-485304.iam.gserviceaccount.com`
7. **Grant Roles**: Vertex AI User, Storage Object Admin, Logs Writer
8. **Generate API Key**: For Vertex AI authentication
9. **Store Secrets**: Use Secret Manager for all credentials
10. **Configure CORS**: Enable for frontend file uploads

### Production Deployment Checklist
- [ ] Deploy backend to Cloud Run (us-central1 or asia-south1)
- [ ] Deploy frontend to Firebase Hosting or Cloud Run
- [ ] Set up custom domain with SSL
- [ ] Configure CDN for static assets
- [ ] Enable Cloud Armor for DDoS protection
- [ ] Set up uptime monitoring
- [ ] Configure log retention (30 days)
- [ ] Test Razorpay webhook locally and in production
- [ ] Verify rate limiting works correctly
- [ ] Test file upload with max size limits
- [ ] Perform security audit (OWASP Top 10)
- [ ] Load test with 1000+ concurrent users

---

## Document History
- **Version 1.0** (Jan 2026): Initial PRD with basic features
- **Version 2.0** (Jan 2026): Added Vertex AI Gemini integration specifications
- **Version 3.0** (Jan 2026): Complete update with:
  - Updated pricing structure (₹249/₹399/₹499)
  - Google Cloud infrastructure details (us-central1)
  - File upload and Cloud Storage integration
  - Student verification system (manual review)
  - Razorpay payment integration
  - Complete database schemas (7 collections)
  - Cost breakdown and budget analysis
  - Admin dashboard specifications

