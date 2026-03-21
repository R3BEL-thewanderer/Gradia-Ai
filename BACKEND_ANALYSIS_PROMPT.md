# Backend Analysis & Documentation Prompt

## YOUR TASK

I need you to thoroughly analyze my complete Gradia backend codebase and create a comprehensive documentation file that will be used to implement neurodivergent-friendly features.

## CONTEXT

Gradia is an AI-powered educational platform. We are redesigning it to be neurodivergent-friendly, supporting students with:
- ADHD
- Autism Spectrum Disorder
- Dyslexia
- Sensory Processing Sensitivity
- Anxiety

The frontend changes have been planned. Now we need to understand the backend to implement supporting features like:
- User preference storage (neurodivergent accessibility settings)
- AI-powered text simplification
- Micro-task generation
- Adaptive content delivery

## WHAT YOU NEED TO DO

### Step 1: Scan the Entire Backend

Read and analyze ALL files in the backend directory:
```
backend/
├── config/
├── models/
├── controllers/
├── services/
├── routes/
├── middleware/
├── utils/
└── server.js
```

### Step 2: Document Everything

Create a single comprehensive Markdown file called `GRADIA_BACKEND_ANALYSIS.md` that includes:

---

## REQUIRED SECTIONS IN THE OUTPUT FILE

### 1. PROJECT OVERVIEW

```markdown
## Project Overview

**Tech Stack:**
- Runtime: [Node.js version]
- Framework: [Express.js version]
- Database: [MongoDB/other]
- AI Integration: [Vertex AI/other]
- Authentication: [JWT/other]
- File Storage: [Cloud Storage/other]

**Project Structure:**
[Describe the overall architecture]

**Key Dependencies:**
[List main npm packages with versions]
```

### 2. DATABASE MODELS

For EACH model file, document:

```markdown
## Database Models

### User Model (models/User.js)

**File Path:** `backend/models/User.js`

**Current Schema:**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  // ... list ALL fields with types
}
```

**Indexes:**
- [List any indexes]

**Methods:**
- [List any instance methods]

**Statics:**
- [List any static methods]

**Virtuals:**
- [List any virtual fields]

**Middleware:**
- [List any pre/post hooks]

**Current Preference Structure (if exists):**
```javascript
user.preferences = {
  // Document existing preference fields
}
```

**IMPORTANT:** Tell me if there's already a `preferences` object and what it contains.

---

[Repeat for ALL models: Course, Task, Flashcard, Quiz, Conversation, Payment, Verification, etc.]
```

### 3. API ENDPOINTS

For EACH route file, document:

```markdown
## API Endpoints

### Authentication Routes (routes/auth.js)

**File Path:** `backend/routes/auth.js`

#### POST /api/auth/register
- **Purpose:** [What it does]
- **Request Body:**
  ```json
  {
    "name": "string",
    "email": "string",
    "password": "string"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "token": "string",
    "user": { ... }
  }
  ```
- **Authentication:** None (public)
- **Controller:** authController.register
- **Validation:** [List validation rules]

---

[Repeat for EVERY endpoint in EVERY route file]
```

### 4. CONTROLLERS

For EACH controller, document:

```markdown
## Controllers

### Auth Controller (controllers/authController.js)

**File Path:** `backend/controllers/authController.js`

#### Function: register(req, res)
- **Purpose:** Creates new user account
- **Logic:**
  1. Validate input
  2. Check if email exists
  3. Hash password
  4. Create user
  5. Generate JWT
  6. Return token + user
- **Error Handling:** [List error scenarios]
- **Database Operations:** User.create()
- **External Services:** None
- **Security Considerations:** [List any security measures]

---

[Repeat for ALL functions in ALL controllers]
```

### 5. AI/VERTEX AI INTEGRATION

**Critical Section - Be Very Detailed:**

```markdown
## Vertex AI Integration

### Configuration (config/vertexAI.js)

**File Path:** `backend/config/vertexAI.js`

**Current Setup:**
```javascript
// Copy the EXACT configuration code here
```

**Models Used:**
- Model 1: [Name, purpose, where it's used]
- Model 2: [Name, purpose, where it's used]

**Environment Variables:**
- VERTEX_AI_PROJECT_ID
- VERTEX_AI_LOCATION
- [List ALL Vertex AI related env vars]

---

### AI Chat Service (services/aiChatService.js or similar)

**File Path:** [exact path]

**How it works:**
1. [Step-by-step explanation]

**Current Prompt Templates:**
```javascript
// Copy EXACT prompt templates used
const chatPrompt = `...`;
```

**Request/Response Format:**
```javascript
// Show how requests are made
// Show how responses are parsed
```

---

### Flashcard Generation Service

[Same detailed format]

---

### Quiz Generation Service

[Same detailed format]

---

### Mind Map Generation Service

[Same detailed format]
```

### 6. MIDDLEWARE

```markdown
## Middleware

### Authentication Middleware (middleware/auth.js)

**File Path:** `backend/middleware/auth.js`

**Function: verifyToken(req, res, next)**
- **Purpose:** [What it does]
- **Logic:**
  ```javascript
  // Copy the EXACT code
  ```
- **Token Source:** [Where token comes from - header/cookie/etc]
- **User Attachment:** [How user is attached to req]
- **Error Scenarios:** [List all error cases]

---

[Repeat for ALL middleware]
```

### 7. SERVICES

```markdown
## Services

### Email Service (services/emailService.js)

**File Path:** [path]

**Configuration:**
- Provider: [SendGrid/Nodemailer/etc]
- Templates: [List email templates]

**Functions:**
1. sendVerificationEmail()
2. sendPasswordReset()
3. [List ALL functions]

**Environment Variables:**
- [List email-related env vars]

---

[Repeat for ALL services: payment, file upload, notifications, etc.]
```

### 8. UTILITIES

```markdown
## Utility Functions

### Encryption Utils (utils/encryption.js)

**File Path:** [path]

**Functions:**
- encryptData(data)
- decryptData(encryptedData)
- [List all utility functions]

**Usage:**
[Where and how these utilities are used]

---

[Repeat for ALL utility files]
```

### 9. AUTHENTICATION FLOW

```markdown
## Authentication Flow

### Current Implementation

**Registration:**
1. [Step 1]
2. [Step 2]
3. [Step n]

**Login:**
1. [Step 1]
2. [Step 2]
3. [Step n]

**Token Management:**
- Token Generation: [How]
- Token Storage: [Where - localStorage/cookie]
- Token Refresh: [If implemented]
- Token Expiration: [Duration]

**Password Security:**
- Hashing Algorithm: [bcrypt/other]
- Salt Rounds: [number]

**Session Management:**
[How sessions work, if applicable]
```

### 10. FILE UPLOAD SYSTEM

```markdown
## File Upload System

### Current Implementation

**Storage:**
- Provider: [Google Cloud Storage/AWS S3/local]
- Bucket/Path: [Details]

**Upload Flow:**
1. [Step-by-step]

**Supported File Types:**
- [List all allowed file types and size limits]

**File Processing:**
- [Any processing done - e.g., image resize, PDF text extraction]

**File Association:**
- [How files are linked to courses/topics/users]

**Security:**
- [Virus scanning, validation, access control]
```

### 11. PAYMENT INTEGRATION

```markdown
## Payment Integration

### Razorpay Setup

**Current Implementation:**
- [Details of how Razorpay is integrated]

**Subscription Plans:**
- Free: [Features]
- Pro (₹249): [Features]
- Student (₹399): [Features]
- Elite (₹499): [Features]

**Payment Flow:**
1. [Create order]
2. [Razorpay popup]
3. [Verification]
4. [Update subscription]

**Webhook Handling:**
- [If implemented]
```

### 12. RATE LIMITING

```markdown
## Rate Limiting

### Current Implementation

**AI Features Rate Limits:**
- Chat: [limits per plan]
- Flashcards: [limits per plan]
- Quiz: [limits per plan]
- Mind Maps: [limits per plan]

**How it's tracked:**
- [Database/Redis/in-memory]

**Reset Logic:**
- [Daily/weekly/monthly reset]

**Enforcement:**
- [Where rate limiting middleware is applied]
```

### 13. DATA STRUCTURES

```markdown
## Key Data Structures

### Task Object Structure
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  title: String,
  // ... EXACT structure as in code
}
```

### Course Object Structure
[Full structure]

### Flashcard Set Structure
[Full structure]

### Quiz Structure
[Full structure]

### Conversation Structure
[Full structure]

[Document ALL key data structures]
```

### 14. ERROR HANDLING

```markdown
## Error Handling

### Global Error Handler

**File Path:** [path]

**How errors are handled:**
```javascript
// Copy EXACT error handling middleware
```

**Error Response Format:**
```json
{
  "success": false,
  "error": "message"
}
```

**Custom Error Classes:**
- [List any custom error classes]
```

### 15. SECURITY MEASURES

```markdown
## Security Measures

**Current Security Features:**
1. Password hashing: [Algorithm]
2. JWT tokens: [Details]
3. Input validation: [How/where]
4. CORS: [Configuration]
5. Rate limiting: [Implementation]
6. SQL injection prevention: [How]
7. XSS prevention: [How]
8. CSRF protection: [If implemented]

**Environment Variables:**
[List ALL environment variables with descriptions]

**Sensitive Data Handling:**
[How sensitive data is stored/transmitted]
```

### 16. DEPLOYMENT CONFIGURATION

```markdown
## Deployment Configuration

**Current Setup:**
- Platform: [Railway/Render/GCP/other]
- Region: [Location]
- Environment: [Production settings]

**Environment Variables Required:**
[Complete list of all env vars needed]

**Database Connection:**
[MongoDB Atlas/other with connection details format]

**Startup Script:**
```json
{
  "scripts": {
    "start": "...",
    "dev": "..."
  }
}
```
```

### 17. ANALYSIS & GAPS

**CRITICAL SECTION:**

```markdown
## Current Architecture Analysis

### What Works Well
1. [Feature 1 and why]
2. [Feature 2 and why]
3. [etc]

### Current Limitations
1. [Limitation 1]
2. [Limitation 2]
3. [etc]

### Where Neurodivergent Features Can Be Added

#### User Preferences Storage
**Current State:**
- User model has preferences: [Yes/No]
- If yes, structure: [Describe]
- If no, where to add: [Suggest location]

**Recommendation:**
[Suggest best approach]

#### AI Text Simplification
**Current State:**
- Vertex AI is already integrated: [Yes/No]
- Current AI services: [List]
- Prompt engineering approach: [Describe]

**Recommendation:**
[How to add text simplification service]

#### Micro-Task Generation
**Current State:**
- Task model structure: [Describe]
- AI generation capabilities: [Describe]

**Recommendation:**
[How to add micro-task generation]

#### Content Chunking
**Current State:**
- How content is stored: [Describe]
- Any existing content processing: [Describe]

**Recommendation:**
[How to implement content chunking]

### Missing Dependencies

**For Neurodivergent Features, we need to add:**
1. [Package name] - [Purpose]
2. [Package name] - [Purpose]
3. [etc]

### Database Schema Changes Required

**User Model:**
```javascript
// Add this field:
preferences: {
  neurodivergent: {
    colorMode: String,
    fontFamily: String,
    // ... full structure
  }
}
```

**Task Model:**
```javascript
// Add these fields:
microTasks: [{
  title: String,
  estimatedMinutes: Number,
  order: Number,
  completed: Boolean
}],
breakdownEnabled: Boolean
```

**[List all other model changes needed]**

### New API Endpoints Required

1. **POST /api/users/preferences/neurodivergent**
   - Purpose: Save accessibility preferences
   - Controller: [Suggest file/function name]

2. **POST /api/ai/simplify-text**
   - Purpose: Simplify content using Vertex AI
   - Controller: [Suggest file/function name]

3. **POST /api/tasks/:id/generate-microtasks**
   - Purpose: Break task into smaller steps
   - Controller: [Suggest file/function name]

[List ALL new endpoints needed]

### New Services Required

1. **textSimplificationService.js**
   - Purpose: [Describe]
   - Functions needed: [List]

2. **microTaskGenerationService.js**
   - Purpose: [Describe]
   - Functions needed: [List]

[List ALL new services needed]
```

### 18. INTEGRATION POINTS

```markdown
## Frontend-Backend Integration Points

### How Frontend Currently Connects

**API Client:**
- Base URL: [URL]
- Authentication: [How token is sent]
- Error handling: [How errors are handled]

**Key Integration Points:**
1. User preferences sync: [How it works now]
2. AI feature requests: [Current flow]
3. Real-time updates: [WebSockets/polling/other]

### Where New Features Will Connect

**Preference Management:**
[Describe the flow]

**Text Simplification:**
[Describe the flow]

**Micro-Task Generation:**
[Describe the flow]
```

---

## OUTPUT FORMAT

Create ONE file called `GRADIA_BACKEND_ANALYSIS.md` with ALL sections above.

**Requirements:**
1. ✅ Be EXTREMELY detailed - copy exact code when relevant
2. ✅ Include file paths for everything
3. ✅ Document EVERY model field, EVERY endpoint, EVERY controller function
4. ✅ Pay special attention to Vertex AI integration (this is critical)
5. ✅ In the "Analysis & Gaps" section, be specific about what needs to change
6. ✅ Include code examples where helpful
7. ✅ Use proper Markdown formatting
8. ✅ Make it easy to search (use clear headers)
9. ✅ Include a table of contents at the top

**Length:** Don't worry about length - be thorough. 5000-10000 lines is fine if needed.

## CRITICAL FOCUS AREAS

Pay extra attention to:

1. **User Model** - This needs to store neurodivergent preferences
2. **Task Model** - This needs to support micro-tasks
3. **Vertex AI Integration** - We'll use this for text simplification and task breakdown
4. **Existing Preference System** - If it exists, how does it work?
5. **API Middleware** - How authentication/validation currently works
6. **Error Handling** - Current patterns we should follow

## START NOW

Begin by reading the entire backend codebase, then create the comprehensive `GRADIA_BACKEND_ANALYSIS.md` file following the structure above.

Focus on being complete and accurate. This document will be used to implement critical accessibility features.
