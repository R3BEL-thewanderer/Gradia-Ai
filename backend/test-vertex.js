/**
 * GRADIA - Vertex AI Test Script
 * 
 * Run this to verify your Vertex AI setup is working correctly
 * 
 * Usage:
 *   node test-vertex.js
 */

require('dotenv').config();
const vertexAIClient = require('./config/vertexAI');

// ANSI color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

async function testVertexAI() {
    console.log(`${colors.cyan}
╔═══════════════════════════════════════════════════════════╗
║          GRADIA - Vertex AI Configuration Test           ║
╚═══════════════════════════════════════════════════════════╝
${colors.reset}`);

    console.log(`${colors.blue}Testing Vertex AI connection...${colors.reset}\n`);

    // Check if configured
    if (!vertexAIClient.isConfigured()) {
        console.error(`${colors.red}❌ FAILED: Vertex AI is not configured!${colors.reset}`);
        console.error(`${colors.yellow}
Please check:
1. Service account JSON file exists at: config/gradia-backend-service.json
2. GOOGLE_APPLICATION_CREDENTIALS is set in .env
3. File has correct permissions
${colors.reset}`);
        process.exit(1);
    }

    console.log(`${colors.green}✓ Vertex AI client initialized${colors.reset}\n`);

    // Test 1: Flash Model (Chat)
    console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.blue}Test 1: Flash Model (Chat)${colors.reset}`);
    console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}\n`);

    try {
        const prompt = 'Explain photosynthesis in exactly 2 sentences.';
        console.log(`Prompt: "${prompt}"\n`);
        console.log('Sending request to gemini-2.5-flash...\n');

        const response = await vertexAIClient.generateWithFlash(prompt);

        console.log(`${colors.green}✅ SUCCESS!${colors.reset}\n`);
        console.log(`Response:\n${colors.cyan}${response.content}${colors.reset}\n`);
        
        if (response.usage) {
            console.log(`Token Usage:`);
            console.log(`  - Prompt Tokens: ${response.usage.promptTokenCount || 'N/A'}`);
            console.log(`  - Response Tokens: ${response.usage.candidatesTokenCount || 'N/A'}`);
            console.log(`  - Total Tokens: ${response.usage.totalTokenCount || 'N/A'}\n`);
        }
    } catch (error) {
        console.error(`${colors.red}❌ FAILED: ${error.message}${colors.reset}\n`);
        process.exit(1);
    }

    // Test 2: Pro Model (Structured Output)
    console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.blue}Test 2: Pro Model (Structured Output)${colors.reset}`);
    console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}\n`);

    try {
        const prompt = `Generate a simple quiz question about the solar system. 
Return ONLY valid JSON in this format (no markdown, no extra text):
{
  "question": "What is the largest planet?",
  "options": ["Earth", "Mars", "Jupiter", "Saturn"],
  "correctAnswer": 2,
  "explanation": "Jupiter is the largest planet"
}`;

        console.log('Sending request to gemini-2.5-pro...\n');

        const response = await vertexAIClient.generateWithPro(prompt);
        
        console.log(`${colors.green}✅ SUCCESS!${colors.reset}\n`);
        console.log(`Raw Response:\n${colors.yellow}${response.content}${colors.reset}\n`);

        // Try to parse JSON
        try {
            const parsed = vertexAIClient.parseJSONResponse(response.content);
            console.log(`${colors.green}✅ JSON Parsing SUCCESS!${colors.reset}\n`);
            console.log(`Parsed Data:`);
            console.log(JSON.stringify(parsed, null, 2));
            console.log();
        } catch (parseError) {
            console.error(`${colors.yellow}⚠️  JSON parsing failed (this is normal if model didn't return pure JSON)${colors.reset}\n`);
        }

        if (response.usage) {
            console.log(`Token Usage:`);
            console.log(`  - Prompt Tokens: ${response.usage.promptTokenCount || 'N/A'}`);
            console.log(`  - Response Tokens: ${response.usage.candidatesTokenCount || 'N/A'}`);
            console.log(`  - Total Tokens: ${response.usage.totalTokenCount || 'N/A'}\n`);
        }
    } catch (error) {
        console.error(`${colors.red}❌ FAILED: ${error.message}${colors.reset}\n`);
        process.exit(1);
    }

    // Test 3: Chat with History
    console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.blue}Test 3: Chat with Conversation History${colors.reset}`);
    console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}\n`);

    try {
        const messages = [
            { role: 'user', content: 'What is the capital of France?' },
            { role: 'model', content: 'The capital of France is Paris.' },
            { role: 'user', content: 'What is it famous for?' }
        ];

        console.log('Conversation History:');
        messages.forEach((msg, i) => {
            if (i < messages.length - 1) {
                console.log(`  ${msg.role === 'user' ? '👤' : '🤖'} ${msg.role}: ${msg.content}`);
            }
        });
        console.log(`\nCurrent Message: "${messages[messages.length - 1].content}"\n`);

        const systemInstruction = 'You are a helpful geography tutor. Keep responses concise.';
        console.log('Sending request with conversation context...\n');

        const response = await vertexAIClient.generateChatResponse(messages, systemInstruction);

        console.log(`${colors.green}✅ SUCCESS!${colors.reset}\n`);
        console.log(`Response:\n${colors.cyan}${response.content}${colors.reset}\n`);
    } catch (error) {
        console.error(`${colors.red}❌ FAILED: ${error.message}${colors.reset}\n`);
        process.exit(1);
    }

    // All tests passed!
    console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.green}
╔═══════════════════════════════════════════════════════════╗
║               🎉 ALL TESTS PASSED! 🎉                    ║
║                                                           ║
║  Your Vertex AI configuration is working correctly!      ║
║  You can now use AI features in your application.        ║
╚═══════════════════════════════════════════════════════════╝
${colors.reset}`);

    console.log(`\n${colors.blue}Next Steps:${colors.reset}`);
    console.log(`1. Start your backend server: ${colors.yellow}npm start${colors.reset}`);
    console.log(`2. Test the chat endpoint: ${colors.yellow}POST /api/ai/chat${colors.reset}`);
    console.log(`3. Monitor usage in GCP Console to track costs\n`);
}

// Run tests
testVertexAI().catch(error => {
    console.error(`${colors.red}
╔═══════════════════════════════════════════════════════════╗
║                    ❌ TEST FAILED ❌                      ║
╚═══════════════════════════════════════════════════════════╝
${colors.reset}`);
    console.error(`\nError: ${error.message}\n`);
    console.error(`Full Error:\n${error.stack}\n`);
    process.exit(1);
});