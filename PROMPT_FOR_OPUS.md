# Prompt for Claude Opus 4.5: Build Gradia Educational Platform

## Context
I need you to build **Gradia**, a premium AI-powered educational platform for students. The platform integrates Google Vertex AI's Gemini models to provide intelligent study assistance.

## What I'm Providing
1. **Product Requirements Document (PRD)**: Complete specification of features, user flows, and technical requirements
2. **UI Design System**: Color palette, typography, component library, and layout patterns
3. **Screenshot**: Reference of Vertex AI Studio showing the Gemini models I want to use

## Core Requirements

### Platform Overview
- **Purpose**: Educational hub for students to organize courses, track tasks, and use AI study tools
- **Target Users**: Students (high school to college level)
- **Monetization**: Subscription-based (Free/Pro/Elite tiers)

### Key Features to Build
1. **Authentication System**: Email/password + Google OAuth
2. **Student Dashboard**: Progress metrics, task overview, quick actions
3. **Course Management**: Subject → Chapter → Topic hierarchy
4. **Study Planner**: Interactive calendar with task management
5. **AI Study Lab** (Primary Feature):
   - **AI Chat**: Context-aware conversations (Gemini 2.5 Flash)
   - **Flashcards**: AI-generated study cards (Gemini 2.5 Pro)
   - **Quizzes**: Custom test generation (Gemini 2.5 Pro)
   - **Mind Maps**: Visual concept mapping (Gemini 2.5 Flash)
6. **Analytics Dashboard**: Progress tracking, heatmaps, performance charts
7. **Payment/Subscription**: Razorpay integration with multiple plans

### Technology Stack
- **Frontend**: HTML5, Vanilla JavaScript (ES6+), TailwindCSS
- **Backend**: Node.js with Express
- **Database**: MongoDB
- **AI Integration**: Google Cloud Vertex AI (Gemini models)
- **Authentication**: JWT + Google OAuth
- **Payments**: Razorpay (for India - INR currency)

### Critical AI Integration Requirements

#### Model Selection
- **gemini-2.5-flash**: For AI Chat and Mind Maps (fast, cost-effective)
- **gemini-2.5-pro**: For Flashcards and Quizzes (superior reasoning)

#### Backend Architecture
```javascript
// All AI requests go through backend proxy:
Frontend → POST /api/ai/{feature} → Vertex AI SDK → Gemini Model

// Example: Flashcard Generation
POST /api/ai/flashcards/generate
Body: {
  "topicId": "topic_123",
  "topicTitle": "Cell Division - Mitosis",
  "numberOfCards": 10,
  "difficulty": "intermediate"
}
```

#### Essential Backend Setup
1. Install: `npm install @google-cloud/vertexai express jsonwebtoken mongoose`
2. Initialize Vertex AI with project credentials (service account JSON)
3. Create separate endpoints for each AI feature
4. Implement rate limiting based on subscription tier
5. Use streaming responses (SSE) for real-time chat experience

#### Prompt Engineering Guidelines
Each AI feature needs carefully crafted system prompts:
- **Chat**: Instructional assistant persona with context awareness
- **Flashcards**: Strict JSON output with educational content generation rules
- **Quizzes**: Question bank generator with difficulty scaling
- **Mind Maps**: Hierarchical concept structuring

(Full prompts are detailed in the PRD - Section 3.5)

### Design Requirements
- **Aesthetic**: Clean, premium, academic
- **Theme**: Light mode default (Navy Blue #135bec primary color)
- **Typography**: Inter font family (various weights)
- **Components**: Glassmorphism effects, smooth transitions, rounded corners (rounded-xl)
- **Layout**: Sidebar navigation + main content grid
- **Responsive**: Mobile-first approach

### User Flow Priority
1. **Sign Up** → **Onboarding** (3-step: profile, goals, courses) → **Payment Selection** → **Dashboard**
2. **Dashboard** → Quick task creation → **Calendar sync**
3. **AI Tools** → Select topic/context → Generate content → Study/Practice
4. **Analytics** → View progress charts → Identify weak areas

## Your Task

### Phase 1: Setup & Foundation
1. Create the complete project structure:
   - `/frontend` (HTML, CSS, JS)
   - `/backend` (API, Vertex AI integration, database)
   - Configuration files (`.env`, `package.json`)
2. Set up authentication system with JWT
3. Implement basic dashboard layout with sidebar navigation

### Phase 2: Core Features
1. Build course management system (add subjects/chapters/topics)
2. Create task management with calendar integration
3. Implement dashboard metrics (progress, study time, focus score)

### Phase 3: AI Study Lab (Critical!)
1. **Set up Vertex AI integration**:
   - Initialize client with credentials
   - Create `/api/ai/chat` endpoint using Gemini 2.5 Flash
   - Create `/api/ai/flashcards/generate` using Gemini 2.5 Pro
   - Create `/api/ai/quiz/generate` using Gemini 2.5 Pro
   - Create `/api/ai/mindmap/generate` using Gemini 2.5 Flash

2. **Implement frontend interfaces**:
   - Chat UI with streaming responses
   - Flashcard study mode with flip animations
   - Quiz interface with instant feedback
   - Mind map visualization (use D3.js or similar)

### Phase 4: Analytics & Payments
1. Build progress tracking system with Chart.js
2. Integrate Razorpay for subscription management
3. Implement rate limiting based on user plan

### Phase 5: Polish & Testing
1. Ensure all UI components match the design system
2. Add loading states, error handling, and success messages
3. Test AI responses for educational accuracy
4. Optimize performance (caching, lazy loading)

## Specific Instructions

### For AI Integration Code
```javascript
// Example backend endpoint structure I need:

const {VertexAI} = require('@google-cloud/vertexai');

router.post('/ai/flashcards/generate', authenticateToken, async (req, res) => {
  try {
    // 1. Check user's subscription and rate limits
    // 2. Initialize Vertex AI with Gemini 2.5 Pro
    const vertex_ai = new VertexAI({
      project: process.env.GOOGLE_CLOUD_PROJECT_ID,
      location: 'us-central1'
    });
    
    const model = vertex_ai.getGenerativeModel({
      model: 'gemini-2.5-pro'
    });
    
    // 3. Construct system prompt with user's topic data
    const prompt = `[See PRD Section 3.5.2 for full prompt template]`;
    
    // 4. Generate flashcards
    const result = await model.generateContent(prompt);
    const flashcards = JSON.parse(result.response.text());
    
    // 5. Save to database and return
    res.json({ success: true, flashcards });
  } catch (error) {
    res.status(500).json({ error: 'AI generation failed' });
  }
});
```

### For Frontend
- Use **Fetch API** for all backend calls
- Store JWT token in `localStorage`
- Display loading spinners during AI generation
- Show error toasts for failed requests

### Environment Variables Needed
```
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
JWT_SECRET=random-secret-key
MONGODB_URI=mongodb://localhost:27017/gradia
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret
```

## Deliverables I Expect
1. **Complete source code** for both frontend and backend
2. **Setup instructions** (README.md) including:
   - How to get Google Cloud credentials
   - How to enable Vertex AI API
   - How to run locally
3. **Database schema** with sample data
4. **API documentation** for all endpoints
5. **Working demo** of at least one AI feature (Chat or Flashcards)

## Important Notes
- **Prioritize AI features** - they are the core value proposition
- **Follow the PRD exactly** for features and user flows
- **Match the design system** for all UI components
- **Handle errors gracefully** - AI APIs can fail
- **Implement proper authentication** - protect API keys
- **Test with real Gemini models** - don't use mock data

## Questions to Answer During Development
1. How to securely store Google Cloud service account credentials?
2. Should I implement response caching for AI-generated content?
3. What's the best way to handle streaming responses in the chat feature?
4. How to validate AI-generated JSON to prevent parsing errors?

## Reference Documents
- Full PRD: `PRD_with_AI_Integration.md`
- UI Design System: `UI_Design_System.md`
- Screenshot: Shows Vertex AI model options (gemini-2.5-flash, gemini-2.5-pro)

---

**Goal**: Build a production-ready, AI-powered educational platform that students will love using. The AI features should feel seamless, fast, and genuinely helpful for learning.

Start with Phase 1 and work through sequentially. Ask me if you need clarification on any feature or technical decision. Let's build something amazing! 🚀
