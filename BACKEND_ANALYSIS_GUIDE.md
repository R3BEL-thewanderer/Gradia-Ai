# How to Use the Backend Analysis Prompt

## 🎯 QUICK START

### Step 1: Upload Your Backend to AI Agent

**Option A: If using Claude Projects**
1. Create a new Claude Project called "Gradia Backend Analysis"
2. Upload your ENTIRE backend folder as a ZIP file
3. Upload the `BACKEND_ANALYSIS_PROMPT.md` file

**Option B: If using Claude Chat (without Projects)**
1. Start a new chat
2. You may need to upload files in batches (Claude has file upload limits)
3. Upload the most important files first:
   - All model files
   - All controller files
   - All route files
   - Config files
   - Service files

### Step 2: Send the Prompt

Copy and paste this message to Claude:

```
I need you to analyze my complete Gradia backend codebase.

I've uploaded:
- The entire backend codebase (all files)
- BACKEND_ANALYSIS_PROMPT.md (detailed instructions)

Please read the BACKEND_ANALYSIS_PROMPT.md file carefully and follow all instructions.

Create a comprehensive GRADIA_BACKEND_ANALYSIS.md file with ALL 18 sections as specified.

This is critical - we're implementing neurodivergent-friendly features and need to understand:
1. Current User model structure (especially preferences)
2. Task model structure
3. Vertex AI integration details (prompts, models, configuration)
4. All API endpoints
5. Where to add new features

Be extremely detailed. Include exact code where relevant.

Start now with Section 1: Project Overview.
```

### Step 3: Wait for Analysis

Claude will generate a comprehensive Markdown file. This may take several responses if it's very long.

If Claude's response is cut off, say:
```
Continue from where you left off
```

### Step 4: Download the Analysis

Once complete, download the `GRADIA_BACKEND_ANALYSIS.md` file.

### Step 5: Send to Me (Assistant)

Come back to this conversation and:
1. Upload the `GRADIA_BACKEND_ANALYSIS.md` file
2. Say: "Here's my backend analysis. Please create the neurodivergent feature implementation guide."

---

## 📋 WHAT YOU'LL GET

The analysis file will be 5,000-10,000 lines and include:

### Section 1: Project Overview
- Tech stack
- Dependencies
- Architecture

### Section 2: Database Models
- Every model documented
- All fields with types
- Existing preference structures
- Indexes and methods

### Section 3: API Endpoints
- Every single endpoint
- Request/response formats
- Authentication requirements
- Controllers used

### Section 4: Controllers
- Every function documented
- Logic breakdown
- Error handling
- Database operations

### Section 5: Vertex AI Integration ⭐ CRITICAL
- Current configuration
- Models being used
- Prompt templates
- Request/response patterns

### Section 6: Middleware
- Authentication
- Validation
- Error handling

### Section 7: Services
- Email service
- Payment service
- AI services
- File upload service

### Section 8-16: [Other sections]
- Utilities
- Authentication flow
- File upload system
- Payment integration
- Rate limiting
- Data structures
- Error handling
- Security measures
- Deployment config

### Section 17: Analysis & Gaps ⭐ CRITICAL
This is what I need most! It will tell me:
- What's already built
- What's missing
- Where to add new features
- Required database changes
- Required API endpoints
- Required services

### Section 18: Integration Points
- How frontend connects
- Where new features fit

---

## 🔍 WHAT I'LL DO WITH IT

Once you send me the `GRADIA_BACKEND_ANALYSIS.md`, I will:

1. **Read and understand your entire backend**
2. **Create implementation specifications** for:
   - Database schema updates
   - New API endpoints
   - New controller functions
   - New Vertex AI prompts
   - Middleware updates
   - Service additions

3. **Generate complete code files**:
   - Updated User model with neurodivergent preferences
   - Updated Task model with micro-tasks support
   - New textSimplificationService.js
   - New microTaskGenerationService.js
   - New preferenceController.js
   - New API routes
   - Migration scripts

4. **Create integration guide**:
   - Step-by-step backend changes
   - Testing procedures
   - Frontend integration points
   - Deployment checklist

---

## ⚠️ IMPORTANT NOTES

### If Your Backend is VERY Large

Claude might not be able to analyze everything in one go. If that happens:

**Batch Approach:**
1. First batch: Models + Routes
2. Second batch: Controllers + Services
3. Third batch: Config + Middleware + Utils

Then combine the analyses.

### If Claude Misses Something

After receiving the analysis, you can ask Claude:
```
Please expand Section [X] with more detail about [specific thing]
```

### If You Want Specific Focus

You can modify the prompt to say:
```
Pay EXTRA attention to:
1. [Specific model]
2. [Specific service]
3. [Specific integration]
```

---

## ✅ CHECKLIST

Before sending the analysis to me, verify it includes:

- [ ] Complete User model documentation
- [ ] Complete Task model documentation
- [ ] All Vertex AI integration details (prompts, config, models)
- [ ] List of all API endpoints with request/response formats
- [ ] Section 17: Analysis & Gaps is filled out
- [ ] Recommendations for where to add new features
- [ ] List of required database changes
- [ ] List of required new endpoints
- [ ] List of required new services

If anything is missing, ask Claude to expand that section.

---

## 🚀 EXPECTED TIMELINE

- **Backend Analysis by Claude:** 10-30 minutes (depending on codebase size)
- **My Implementation Spec Creation:** 1-2 hours
- **Your Implementation:** 2-4 days (depending on complexity)

---

## 💡 PRO TIPS

### Tip 1: Check Vertex AI Section First
The Vertex AI integration section is critical. Make sure Claude documents:
- Exact model names (e.g., "gemini-2.5-flash-002")
- Current prompt templates (verbatim)
- Configuration setup
- How responses are parsed

### Tip 2: Verify Preference System
Check if there's already a `user.preferences` object. If yes, we'll extend it. If no, we'll create it.

### Tip 3: Look for Existing Patterns
See how other features are implemented. We'll follow the same patterns for consistency.

### Tip 4: Note Any Concerns
If Claude identifies security issues or outdated dependencies, note them for later.

---

## 🎯 FINAL OUTPUT YOU'LL GET FROM ME

After I analyze your backend documentation, I'll create:

### 1. DATABASE_SCHEMA_UPDATES.md
Complete schema changes with migration scripts

### 2. API_ENDPOINTS_SPECIFICATION.md
All new endpoints with full request/response formats

### 3. CONTROLLER_IMPLEMENTATIONS.md
Complete controller code for new features

### 4. VERTEX_AI_PROMPTS.md
New prompt templates for text simplification and micro-task generation

### 5. SERVICE_IMPLEMENTATIONS.md
New service files (textSimplification, microTaskGeneration, etc.)

### 6. INTEGRATION_GUIDE.md
Step-by-step guide to integrate everything

### 7. TESTING_CHECKLIST.md
How to test all new features

### 8. FRONTEND_BACKEND_CONNECTION.md
How frontend will call these new APIs

---

## 📞 NEED HELP?

### If Claude Won't Upload Files
Try:
- Zipping the backend folder first
- Uploading as individual files
- Using Claude Projects feature (more reliable)

### If Analysis is Incomplete
Say to Claude:
```
Section [X] seems incomplete. Please expand it with:
- [Specific detail 1]
- [Specific detail 2]
```

### If Analysis is Too Generic
Say to Claude:
```
Please provide more specific details:
- Copy exact code from [file]
- Show the actual schema, not just "various fields"
- Include real prompt templates, not placeholders
```

---

## ✅ READY?

1. Upload your Gradia backend to Claude
2. Upload BACKEND_ANALYSIS_PROMPT.md
3. Send the prompt
4. Get the GRADIA_BACKEND_ANALYSIS.md
5. Come back here and upload it to me
6. I'll create your complete implementation guide!

**Let's make Gradia neurodivergent-friendly!** 🧠💚
