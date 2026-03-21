# Vertex AI Integration Guide for Gradia
## Using Service Account Authentication (Iowa Region)

**Gradia: An AI-Powered Learning Platform for Neurodivergent Students**

**Current Production Setup:**
- **Project ID**: `gradia-485304`
- **Project Number**: `615695877953`
- **Location**: `us-central1` (Iowa, USA)
- **Authentication**: Service Account JSON (gradia-service-account.json)
- **Models**: 
  - `gemini-2.5-flash` (Chat, Mind Maps, Reports)
  - `gemini-2.5-pro` (Flashcards, Quizzes)
- **Purpose**: Deliver accessible, neurodivergent-friendly AI-assisted learning

---

## Authentication Method: Service Account (SDK)

### Why Service Account?
✅ **Advantages:**
- Official Google Cloud SDK support
- Better abstractions and error handling
- More secure (credentials not exposed in code)
- Better for server-side applications
- Production-ready and battle-tested

---

## Implementation for Gradia (Service Account Auth)

### Step 1: Backend Setup

#### Install Dependencies
```bash
cd backend
npm install
# Key packages:
# - @google-cloud/vertexai (for Vertex AI)
# - @google-cloud/storage (for file uploads)
# - express, mongoose, jsonwebtoken, bcrypt, dotenv
```

#### Service Account Credentials
1. Download `gradia-service-account.json` from GCP Console
2. Place it in `backend/config/gradia-service-account.json`
3. **IMPORTANT**: Add to `.gitignore` (never commit credentials!)

#### Create `.env` File
```env
# Google Cloud Vertex AI
GOOGLE_CLOUD_PROJECT_ID=gradia-485304
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=./config/gradia-service-account.json

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gradia

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=7days

# Google Cloud Storage
GOOGLE_CLOUD_STORAGE_BUCKET=gradia-user-uploads

# Razorpay Payment
RAZORPAY_KEY_ID=rzp_key_xxxxx
RAZORPAY_KEY_SECRET=rzp_secret_xxxxx

# Server
PORT=5000
NODE_ENV=production
```

---

### Step 2: Vertex AI Client Configuration

The Vertex AI client is already configured in `backend/config/vertexAI.js`. Key components:

#### Initialization
```javascript
const { VertexAI } = require('@google-cloud/vertexai');

const vertexAI = new VertexAI({
  project: process.env.GOOGLE_CLOUD_PROJECT_ID,    // gradia-485304
  location: process.env.GOOGLE_CLOUD_LOCATION,      // us-central1
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
});
```

#### Model Configuration
```javascript
// Gemini Flash (Fast, cost-effective)
const flashModel = vertexAI.preview.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    maxOutputTokens: 8192,
    temperature: 0.7,
    topP: 0.95,
  },
  safetySettings: [
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
  ],
});

// Gemini Pro (Superior reasoning)
const proModel = vertexAI.preview.getGenerativeModel({
  model: 'gemini-2.5-pro',
  generationConfig: {
    maxOutputTokens: 8192,
    temperature: 0.3,  // Lower for factual content
    topP: 0.9,
  },
  // Same safety settings...
});
```

#### Method Implementations

**Generate with Flash (Chat, Mind Maps):**
```javascript
async generateWithFlash(prompt, systemInstruction = '') {
  const response = await this.flashModel.generateContent({
    contents: [{
      role: 'user',
      parts: [{ text: prompt }]
    }],
    systemInstruction: systemInstruction
  });
  return response.response.candidates[0].content.parts[0].text;
}
```

**Generate with Pro (Flashcards, Quizzes):**
```javascript
async generateWithPro(prompt, systemInstruction = '') {
  const response = await this.proModel.generateContent({
    contents: [{
      role: 'user',
      parts: [{ text: prompt }]
    }],
    systemInstruction: systemInstruction
  });
  return response.response.candidates[0].content.parts[0].text;
}
```

---

### Step 3: API Endpoints Implementation

Create `backend/routes/ai.js`:

```javascript
const express = require('express');
const router = express.Router();
const vertexAI = require('../utils/vertexAI');
const { authenticateToken } = require('../middleware/auth');
const { checkUsageLimit } = require('../middleware/rateLimiter');

// ============================================
// AI CHAT ENDPOINT (Gemini Flash)
// ============================================
router.post('/chat', authenticateToken, checkUsageLimit('chat'), async (req, res) => {
  try {
    const { message, context, conversationHistory } = req.body;

    // Build system instruction
    const systemInstruction = `You are Gradia AI, an intelligent study assistant specializing in educational content.

Your role is to:
- Provide clear, accurate explanations tailored to the student's education level
- Break down complex concepts into digestible parts
- Use analogies and examples when helpful
- Encourage critical thinking with follow-up questions

Student's education level: ${req.user.educationLevel || 'high school'}
${context ? `Context: ${context.type} - ${context.title}` : ''}`;

    // Build conversation prompt
    let fullPrompt = '';
    
    // Add conversation history if exists
    if (conversationHistory && conversationHistory.length > 0) {
      fullPrompt += 'Previous conversation:\n';
      conversationHistory.forEach(msg => {
        fullPrompt += `${msg.role === 'user' ? 'Student' : 'Assistant'}: ${msg.content}\n`;
      });
      fullPrompt += '\n';
    }

    // Add context content if provided
    if (context && context.content) {
      fullPrompt += `Reference material:\n${context.content}\n\n`;
    }

    // Add current message
    fullPrompt += `Student's question: ${message}`;

    // Generate response
    const result = await vertexAI.generateWithFlash(fullPrompt, systemInstruction);

    // Update user's daily usage
    await updateUsage(req.user._id, 'chat');

    res.json({
      success: true,
      response: result.content
    });

  } catch (error) {
    console.error('Chat Error:', error);
    res.status(500).json({
      success: false,
      error: 'AI service temporarily unavailable. Please try again.',
      code: 'AI_SERVICE_ERROR'
    });
  }
});

// ============================================
// FLASHCARD GENERATION (Gemini Pro)
// ============================================
router.post('/flashcards/generate', authenticateToken, checkUsageLimit('flashcards'), async (req, res) => {
  try {
    const { topicId, topicTitle, numberOfCards, difficulty, educationLevel } = req.body;

    const systemInstruction = `You are a flashcard generation expert for Gradia.

Generate ${numberOfCards} flashcards for the topic: "${topicTitle}"
Education level: ${educationLevel || 'high school'}
Difficulty: ${difficulty || 'medium'}

Requirements:
1. Create clear, concise questions (front of card)
2. Provide accurate, complete answers (back of card)
3. Cover key concepts, definitions, and important details
4. Vary question types: definitions, explanations, comparisons, applications
5. Ensure factual accuracy
6. Use appropriate terminology for the education level

CRITICAL: Return ONLY a valid JSON array. No markdown, no explanations, no text outside the JSON.

Format:
[
  {
    "front": "question here",
    "back": "answer here",
    "difficulty": "easy|medium|hard"
  }
]`;

    const prompt = `Generate ${numberOfCards} high-quality flashcards about: ${topicTitle}`;

    const result = await vertexAI.generateWithPro(prompt, systemInstruction);

    // Parse JSON response
    let flashcards;
    try {
      // Remove markdown code blocks if present
      const cleanedContent = result.content
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      flashcards = JSON.parse(cleanedContent);
    } catch (parseError) {
      throw new Error('AI returned invalid JSON format');
    }

    // Update user's daily usage
    await updateUsage(req.user._id, 'flashcards', numberOfCards);

    res.json({
      success: true,
      flashcards: flashcards
    });

  } catch (error) {
    console.error('Flashcard Generation Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate flashcards. Please try again.',
      code: 'FLASHCARD_ERROR'
    });
  }
});

// ============================================
// QUIZ GENERATION (Gemini Pro)
// ============================================
---

### Step 3: API Endpoints Implementation

All AI endpoints are implemented in `backend/routes/aiChat.js`, `backend/routes/flashcard.js`, `backend/routes/quiz.js`, and `backend/routes/mindmap.js`.

#### AI Chat Endpoint
```
POST /api/ai/chat
```

**Request:**
```json
{
  "message": "Explain photosynthesis",
  "conversationId": "conv_123",
  "context": {
    "type": "topic",
    "id": "topic_456"
  }
}
```

**Response:**
```json
{
  "success": true,
  "response": "AI-generated answer...",
  "conversationId": "conv_123"
}
```

#### Flashcard Generation Endpoint
```
POST /api/ai/flashcards/generate
```

**Request:**
```json
{
  "topicId": "topic_456",
  "topicTitle": "Cell Division",
  "numberOfCards": 10,
  "difficulty": "intermediate",
  "educationLevel": "high_school"
}
```

**Response:**
```json
{
  "success": true,
  "flashcards": [
    {
      "id": "fc_001",
      "front": "What are the phases of mitosis?",
      "back": "Prophase, Metaphase, Anaphase, Telophase",
      "difficulty": "medium"
    }
  ]
}
```

#### Quiz Generation Endpoint
```
POST /api/ai/quiz/generate
```

**Request:**
```json
{
  "topicTitle": "Newton's Laws",
  "numberOfQuestions": 10,
  "difficulty": "hard",
  "questionTypes": ["multiple_choice"],
  "educationLevel": "college"
}
```

**Response:**
```json
{
  "success": true,
  "quiz": {
    "id": "quiz_001",
    "questions": [
      {
        "id": "q1",
        "type": "multiple_choice",
        "question": "F = ma is:",
        "options": ["Force formula", "Newton's 2nd Law", "Both A and B"],
        "correctAnswer": 2,
        "explanation": "..."
      }
    ]
  }
}
```

#### Mind Map Generation Endpoint
```
POST /api/ai/mindmap/generate
```

**Request:**
```json
{
  "topicTitle": "World War II",
  "depth": 3
}
```

---

### Step 4: Rate Limiting (Subscription-Based)

Rate limits are enforced by subscription plan in `backend/middleware/rateLimiter.js`:

| Plan | Chat | Flashcards | Quizzes | Mind Maps |
|------|------|------------|---------|-----------|
| Free | Blocked | Blocked | Blocked | Blocked |
| Pro | 50/day | 5/day | 3/day | 2/day |
| Student | 150/day | 15/day | 8/day | 5/day |
| Elite | Unlimited | Unlimited | Unlimited | Unlimited |

---

### Step 5: File Upload Integration

For uploading files to Google Cloud Storage:

```javascript
// backend/config/storage.js
const { Storage } = require('@google-cloud/storage');

const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
});

const bucket = storage.bucket(process.env.GOOGLE_CLOUD_STORAGE_BUCKET);
```

**Upload Example:**
```javascript
const filePath = `users/${userId}/documents/${fileName}`;
await bucket.file(filePath).save(fileBuffer);
```

---

### Step 6: MongoDB Connection

```javascript
// backend/config/database.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

---

### Step 7: Error Handling

All AI endpoints implement consistent error handling:

```javascript
{
  "success": false,
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": "Additional context"
}
```

**Common Error Codes:**
- `AI_UNAVAILABLE` - Vertex AI service not configured
- `SUBSCRIPTION_REQUIRED` - User needs paid plan
- `RATE_LIMIT_EXCEEDED` - Daily limit reached
- `INVALID_REQUEST` - Missing/invalid parameters
- `FILE_TOO_LARGE` - File exceeds 10MB limit
- `FILE_PARSE_ERROR` - Cannot extract text from file

---

### Step 8: Testing the Integration

#### Using cURL to test Chat endpoint:
```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Explain photosynthesis in simple terms",
    "context": {
      "type": "topic",
      "id": "topic_456"
    }
  }'
```

#### Expected Response:
```json
{
  "success": true,
  "response": "Photosynthesis is the process where plants convert sunlight into chemical energy..."
}
```

---

## Deployment

### Cloud Run (Recommended)
```bash
# Build Docker image
docker build -t gradia-backend .

# Push to Google Container Registry
docker tag gradia-backend gcr.io/gradia-485304/gradia-backend
docker push gcr.io/gradia-485304/gradia-backend

# Deploy to Cloud Run
gcloud run deploy gradia-backend \
  --image gcr.io/gradia-485304/gradia-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 5000
CMD ["node", "server.js"]
```

---

## Scaling & Cost Optimization

### Caching Strategy
For frequently requested content, consider implementing Redis caching:
```javascript
const redis = require('redis');
const client = redis.createClient();

// Cache successful responses for 24 hours
await client.setex(`flashcards:${topicId}`, 86400, JSON.stringify(result));
```

### Cost Breakdown (Estimated Monthly)
- Gemini Flash: ~₹15-50/month (chat, mind maps)
- Gemini Pro: ~₹500-1000/month (flashcards, quizzes)
- Cloud Storage: ~₹20-50/month (uploads)
- Cloud Run: ~₹100-500/month (compute)
- MongoDB Atlas: ~₹50-200/month (depending on usage)

**Total estimated monthly cost: ₹700-1800 (~$8-22 USD)**

---

## Troubleshooting

### Common Issues

**1. "Service Account credentials not found"**
```
Solution: Ensure GOOGLE_APPLICATION_CREDENTIALS points to correct JSON file
Check: ls -la backend/config/gradia-service-account.json
```

**2. "Project not found: gradia-485304"**
```
Solution: Verify project ID in GCP Console
Command: gcloud projects list
```

**3. "Location us-central1 not supported for model gemini-2.5-flash"**
```
Solution: Verify model availability in region
Command: gcloud ai models list --location us-central1
```

**4. "Quota exceeded"**
```
Solution: Check GCP Console Quotas & System Quotas
Increase quota or wait for reset (typically daily)
```

---

## Security Best Practices

1. ✅ Never commit `gradia-service-account.json` to Git
2. ✅ Use environment variables for all sensitive data
3. ✅ Rotate service account keys regularly
4. ✅ Enable audit logging in GCP Console
5. ✅ Implement rate limiting per user
6. ✅ Validate all user inputs server-side
7. ✅ Use CORS appropriately for frontend domains
8. ✅ Implement request signing for Cloud Storage

---

## Additional Resources

- [Google Vertex AI Documentation](https://cloud.google.com/vertex-ai/docs)
- [Gemini API Reference](https://ai.google.dev/tutorials/rest_quickstart)
- [Cloud Storage Node.js Client](https://cloud.google.com/nodejs/docs/reference/storage/latest)
- [Express.js Guide](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)

---

**Last Updated**: March 21, 2026
**Status**: Production Ready
**Supported Models**: Gemini 2.5 Flash, Gemini 2.5 Pro
      if (limit !== Infinity) {
        const usage = user.aiUsage[feature]?.daily || 0;
        
        if (usage >= limit) {
          return res.status(429).json({
            success: false,
            error: `Daily limit reached for ${feature}. Upgrade to Elite for unlimited access.`,
            code: 'RATE_LIMIT_EXCEEDED',
            upgradeUrl: '/pricing'
          });
        }
      }

      next();
    } catch (error) {
      console.error('Rate Limit Check Error:', error);
      res.status(500).json({
        success: false,
        error: 'Unable to verify usage limits'
      });
    }
  };
}

module.exports = { checkUsageLimit };
```

---

### Step 5: Frontend Implementation Example

Create `frontend/js/ai-chat.js`:

```javascript
class GradiaAIChat {
  constructor() {
    this.conversationHistory = [];
    this.apiUrl = 'http://localhost:5000/api/ai';
  }

  async sendMessage(message, context = null) {
    try {
      // Show loading state
      this.showLoading();

      const token = localStorage.getItem('authToken');
      
      const response = await fetch(`${this.apiUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: message,
          context: context,
          conversationHistory: this.conversationHistory
        })
      });

      const data = await response.json();

      if (!data.success) {
        if (data.code === 'SUBSCRIPTION_REQUIRED') {
          this.showUpgradePrompt();
        } else {
          this.showError(data.error);
        }
        return;
      }

      // Add to conversation history
      this.conversationHistory.push(
        { role: 'user', content: message },
        { role: 'model', content: data.response }
      );

      // Display response
      this.displayMessage(data.response, 'ai');
      
      this.hideLoading();

    } catch (error) {
      console.error('Chat Error:', error);
      this.showError('Failed to connect to AI service. Please try again.');
      this.hideLoading();
    }
  }

  displayMessage(content, sender) {
    const chatContainer = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerHTML = this.formatMessage(content);
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  formatMessage(content) {
    // Convert markdown to HTML (basic implementation)
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  showLoading() {
    document.getElementById('loading-indicator').classList.remove('hidden');
  }

  hideLoading() {
    document.getElementById('loading-indicator').classList.add('hidden');
  }

  showError(message) {
    // Implement your error toast/notification
    alert(message);
  }

  showUpgradePrompt() {
    // Redirect to pricing or show modal
    if (confirm('This feature requires a paid subscription. Upgrade now?')) {
      window.location.href = '/pricing.html';
    }
  }
}

// Initialize
const chat = new GradiaAIChat();

// Event listener for send button
document.getElementById('send-btn').addEventListener('click', () => {
  const input = document.getElementById('message-input');
  const message = input.value.trim();
  
  if (message) {
    chat.sendMessage(message);
    input.value = '';
  }
});
```

---

## Step 6: Testing Your Integration

### Test with cURL:

```bash
# Replace YOUR_API_KEY with your actual API key
curl "https://aiplatform.googleapis.com/v1/projects/ekram-bot/locations/asia-south1/publishers/google/models/gemini-2.5-flash-002:generateContent?key=YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [
      {
        "role": "user",
        "parts": [
          {
            "text": "Explain photosynthesis in simple terms"
          }
        ]
      }
    ],
    "generationConfig": {
      "temperature": 0.7,
      "maxOutputTokens": 2048
    }
  }'
```

---

## Important Security Notes

1. **Never expose API key in frontend code**
2. **Add API key to `.gitignore`**:
   ```
   .env
   node_modules/
   ```

3. **Use environment variables in production**:
   ```bash
   # On your server
   export VERTEX_AI_API_KEY="your-key-here"
   export GOOGLE_CLOUD_PROJECT_ID="ekram-bot"
   export GOOGLE_CLOUD_LOCATION="asia-south1"
   ```

---

## Next Steps

1. Create API key in Google Cloud Console (you've done this ✅)
2. Copy the key to your `.env` file
3. Implement the backend endpoints using the code above
4. Test with Postman or cURL
5. Build frontend interfaces
6. Deploy to production (use environment variables for secrets)

Your setup is ready to go with:
- **Project**: ekram-bot
- **Location**: asia-south1 (Mumbai - good for Indian users!)
- **Models**: gemini-2.5-flash and gemini-2.5-pro

Good luck building Gradia! 🚀
