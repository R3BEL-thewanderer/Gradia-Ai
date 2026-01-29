# Vertex AI Integration Guide for Gradia
## Using API Key Authentication (Mumbai Region)

Based on your setup:
- **Project ID**: `ekram-bot`
- **Location**: `asia-south1` (Mumbai)
- **API Key**: Generated (from screenshot)

---

## Authentication Method Comparison

### Method 1: API Key (REST API) ✅ RECOMMENDED FOR YOU
**Pros:**
- Simpler setup (no JSON file needed)
- Works directly with REST API
- Easy to deploy

**Cons:**
- Less features than SDK
- Need to construct HTTP requests manually

### Method 2: Service Account (SDK)
**Pros:**
- Official SDK with better abstractions
- More features and easier code

**Cons:**
- Requires downloading service account JSON
- More complex authentication flow

---

## Implementation for Gradia (Using API Key)

### Step 1: Backend Setup

#### Install Dependencies
```bash
npm install express dotenv axios jsonwebtoken mongoose bcrypt express-validator cors
```

#### Create `.env` File
```env
# Google Cloud Vertex AI
GOOGLE_CLOUD_PROJECT_ID=ekram-bot
GOOGLE_CLOUD_LOCATION=asia-south1
VERTEX_AI_API_KEY=your-actual-api-key-here

# MongoDB
MONGODB_URI=mongodb://localhost:27017/gradia

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this

# Server
PORT=5000
NODE_ENV=development
```

---

### Step 2: Create Vertex AI Helper Module

Create `backend/utils/vertexAI.js`:

```javascript
const axios = require('axios');

class VertexAIClient {
  constructor() {
    this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    this.location = process.env.GOOGLE_CLOUD_LOCATION;
    this.apiKey = process.env.VERTEX_AI_API_KEY;
    
    // Base URL for Vertex AI REST API
    this.baseUrl = 'https://aiplatform.googleapis.com/v1';
  }

  /**
   * Generate content using Gemini Flash model
   * Use for: AI Chat, Mind Maps
   */
  async generateWithFlash(prompt, systemInstruction = '') {
    return this._generateContent('gemini-2.5-flash-002', prompt, systemInstruction);
  }

  /**
   * Generate content using Gemini Pro model
   * Use for: Flashcards, Quizzes
   */
  async generateWithPro(prompt, systemInstruction = '') {
    return this._generateContent('gemini-2.5-pro-002', prompt, systemInstruction);
  }

  /**
   * Internal method to call Vertex AI API
   */
  async _generateContent(model, prompt, systemInstruction) {
    const endpoint = `${this.baseUrl}/projects/${this.projectId}/locations/${this.location}/publishers/google/models/${model}:generateContent`;
    
    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
      }
    };

    // Add system instruction if provided
    if (systemInstruction) {
      requestBody.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    try {
      const response = await axios.post(
        `${endpoint}?key=${this.apiKey}`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      // Extract text from response
      const content = response.data.candidates[0].content.parts[0].text;
      return {
        success: true,
        content: content,
        raw: response.data
      };
    } catch (error) {
      console.error('Vertex AI Error:', error.response?.data || error.message);
      throw new Error('AI generation failed: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Streaming response for chat (Server-Sent Events)
   */
  async streamWithFlash(prompt, systemInstruction, onChunk) {
    const endpoint = `${this.baseUrl}/projects/${this.projectId}/locations/${this.location}/publishers/google/models/gemini-2.5-flash-002:streamGenerateContent`;
    
    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      }
    };

    if (systemInstruction) {
      requestBody.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    try {
      const response = await axios.post(
        `${endpoint}?key=${this.apiKey}&alt=sse`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          responseType: 'stream'
        }
      );

      return response.data;
    } catch (error) {
      console.error('Streaming Error:', error.response?.data || error.message);
      throw new Error('Streaming failed');
    }
  }
}

module.exports = new VertexAIClient();
```

---

### Step 3: Implement AI Endpoints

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
router.post('/quiz/generate', authenticateToken, checkUsageLimit('quizzes'), async (req, res) => {
  try {
    const { subject, topicId, topicTitle, numberOfQuestions, difficulty, questionTypes, educationLevel } = req.body;

    const systemInstruction = `You are a quiz generation expert for Gradia's Test Mode.

Create ${numberOfQuestions} ${difficulty} difficulty questions about: "${topicTitle}"
Subject: ${subject}
Education level: ${educationLevel || 'high school'}
Question types: ${questionTypes.join(', ')}

Requirements:
1. Ensure questions are challenging but fair for the specified difficulty
2. For multiple choice: provide 4 options with only 1 correct answer
3. Avoid obvious/trick questions - test genuine understanding
4. Include brief explanations for correct answers
5. Cover diverse aspects of the topic
6. Ensure factual accuracy

CRITICAL: Return ONLY a valid JSON array. No markdown, no explanations.

Format:
[
  {
    "type": "multiple_choice|true_false|short_answer",
    "question": "question text",
    "options": ["option1", "option2", "option3", "option4"],
    "correctAnswer": 0,
    "explanation": "why this is correct"
  }
]

For true/false questions, use options: ["True", "False"] with correctAnswer as 0 or 1.`;

    const prompt = `Generate ${numberOfQuestions} quiz questions for: ${topicTitle}`;

    const result = await vertexAI.generateWithPro(prompt, systemInstruction);

    // Parse JSON response
    let questions;
    try {
      const cleanedContent = result.content
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      questions = JSON.parse(cleanedContent);
    } catch (parseError) {
      throw new Error('AI returned invalid JSON format');
    }

    // Update user's daily usage
    await updateUsage(req.user._id, 'quizzes', numberOfQuestions);

    res.json({
      success: true,
      quiz: {
        id: `quiz_${Date.now()}`,
        title: `${topicTitle} - ${difficulty} Quiz`,
        questions: questions
      }
    });

  } catch (error) {
    console.error('Quiz Generation Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate quiz. Please try again.',
      code: 'QUIZ_ERROR'
    });
  }
});

// ============================================
// MIND MAP GENERATION (Gemini Flash)
// ============================================
router.post('/mindmap/generate', authenticateToken, checkUsageLimit('mindmaps'), async (req, res) => {
  try {
    const { topicId, topicTitle, depth } = req.body;

    const systemInstruction = `You are a mind map generation specialist for Gradia.

Create a hierarchical mind map for: "${topicTitle}"
Depth: ${depth || 3} levels

Requirements:
1. Start with the central topic
2. Identify 4-6 main branches (key aspects/themes)
3. For each branch, create ${depth - 1} levels of sub-concepts
4. Use clear, concise labels (2-5 words per node)
5. Ensure logical hierarchy and relationships
6. Cover breadth and depth of the topic

CRITICAL: Return ONLY a valid JSON object. No markdown, no explanations.

Format:
{
  "central": "central topic",
  "branches": [
    {
      "label": "main branch",
      "subnodes": [
        {
          "label": "sub-concept",
          "subnodes": []
        }
      ]
    }
  ]
}`;

    const prompt = `Generate a mind map for: ${topicTitle}`;

    const result = await vertexAI.generateWithFlash(prompt, systemInstruction);

    // Parse JSON response
    let mindmap;
    try {
      const cleanedContent = result.content
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      mindmap = JSON.parse(cleanedContent);
    } catch (parseError) {
      throw new Error('AI returned invalid JSON format');
    }

    // Update user's daily usage
    await updateUsage(req.user._id, 'mindmaps');

    res.json({
      success: true,
      mindmap: mindmap
    });

  } catch (error) {
    console.error('Mind Map Generation Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate mind map. Please try again.',
      code: 'MINDMAP_ERROR'
    });
  }
});

// Helper function to update usage (implement based on your DB schema)
async function updateUsage(userId, feature, count = 1) {
  // TODO: Implement actual database update
  // Example: await User.updateOne(
  //   { _id: userId },
  //   { $inc: { [`aiUsage.${feature}.daily`]: count } }
  // );
}

module.exports = router;
```

---

### Step 4: Create Rate Limiter Middleware

Create `backend/middleware/rateLimiter.js`:

```javascript
const User = require('../models/User');

// Subscription limits
const LIMITS = {
  free: {
    chat: 0,
    flashcards: 0,
    quizzes: 0,
    mindmaps: 0
  },
  pro: {
    chat: 100,
    flashcards: 50,
    quizzes: 20,
    mindmaps: 5
  },
  elite: {
    chat: Infinity,
    flashcards: Infinity,
    quizzes: Infinity,
    mindmaps: Infinity
  }
};

async function checkUsageLimit(feature) {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);
      
      // Check if subscription is active
      if (user.subscription.plan === 'free') {
        return res.status(403).json({
          success: false,
          error: 'This feature requires a paid subscription.',
          code: 'SUBSCRIPTION_REQUIRED',
          upgradeUrl: '/pricing'
        });
      }

      const userPlan = user.subscription.plan;
      const limit = LIMITS[userPlan][feature];

      // Check if limit is reached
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
