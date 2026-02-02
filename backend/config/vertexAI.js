/**
 * GRADIA - Vertex AI Configuration
 * 
 * Configuration and client for Google Vertex AI Gemini models
 * Project: gradia-485304
 * Region: us-central1
 * 
 * Models:
 * - gemini-2.5-flash-002: For Chat, Mind Maps (fast, cost-effective)
 * - gemini-2.5-pro-002: For Flashcards, Quizzes (superior reasoning)
 * 
 * UPDATED: Uses Service Account authentication instead of API keys
 */

const { VertexAI } = require('@google-cloud/vertexai');
const path = require('path');

class VertexAIClient {
    constructor() {
        this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || 'gradia-485304';
        this.location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';

        // Path to service account JSON file
        const keyFilePath = process.env.GOOGLE_APPLICATION_CREDENTIALS ||
            path.join(__dirname, '../config/gradia-backend-service.json');

        // Model constants
        this.MODELS = {
            FLASH: 'gemini-2.5-flash',  // Chat, Mind Maps
            PRO: 'gemini-2.5-pro'        // Flashcards, Quizzes
        };
        try {
            // Initialize Vertex AI with Service Account
            this.vertexAI = new VertexAI({
                project: this.projectId,
                location: this.location,
                keyFilename: keyFilePath
            });

            // Initialize model instances
            this.flashModel = this.vertexAI.preview.getGenerativeModel({
                model: this.MODELS.FLASH,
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

            this.proModel = this.vertexAI.preview.getGenerativeModel({
                model: this.MODELS.PRO,
                generationConfig: {
                    maxOutputTokens: 8192,
                    temperature: 0.3,  // Lower temperature for factual content
                    topP: 0.9,
                },
                safetySettings: [
                    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                ],
            });

            this.configured = true;
            console.log('✅ Vertex AI initialized successfully');
        } catch (error) {
            console.error('❌ Vertex AI initialization failed:', error.message);
            this.configured = false;
        }
    }

    /**
     * Check if Vertex AI is configured
     * @returns {boolean}
     */
    isConfigured() {
        return this.configured;
    }

    /**
     * Generate content using Gemini Flash model
     * Use for: AI Chat, Mind Maps, Weekly Reports
     * 
     * @param {string} prompt - User prompt
     * @param {string} systemInstruction - System instruction for AI
     * @returns {Promise<object>} - AI response
     */
    async generateWithFlash(prompt, systemInstruction = '') {
        if (!this.isConfigured()) {
            throw new Error('Vertex AI is not configured. Check service account credentials.');
        }

        try {
            const request = {
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: prompt }]
                    }
                ]
            };

            // Add system instruction if provided
            if (systemInstruction) {
                request.systemInstruction = {
                    parts: [{ text: systemInstruction }]
                };
            }

            const result = await this.flashModel.generateContent(request);
            const response = result.response;

            // Extract text from response
            const content = response.candidates[0].content.parts[0].text;

            return {
                success: true,
                content: content,
                model: this.MODELS.FLASH,
                usage: response.usageMetadata || null
            };
        } catch (error) {
            console.error('❌ Flash Model Error:', error.message);
            throw new Error('AI generation failed: ' + error.message);
        }
    }

    /**
     * Generate content using Gemini Pro model
     * Use for: Flashcards, Quizzes (requires superior reasoning)
     * 
     * @param {string} prompt - User prompt
     * @param {string} systemInstruction - System instruction for AI
     * @returns {Promise<object>} - AI response
     */
    async generateWithPro(prompt, systemInstruction = '') {
        if (!this.isConfigured()) {
            throw new Error('Vertex AI is not configured. Check service account credentials.');
        }

        try {
            const request = {
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: prompt }]
                    }
                ]
            };

            // Add system instruction if provided
            if (systemInstruction) {
                request.systemInstruction = {
                    parts: [{ text: systemInstruction }]
                };
            }

            const result = await this.proModel.generateContent(request);
            const response = result.response;

            // Extract text from response
            const content = response.candidates[0].content.parts[0].text;

            return {
                success: true,
                content: content,
                model: this.MODELS.PRO,
                usage: response.usageMetadata || null
            };
        } catch (error) {
            console.error('❌ Pro Model Error:', error.message);
            throw new Error('AI generation failed: ' + error.message);
        }
    }

    /**
     * Generate chat response with conversation history and multimodal support
     * Used by AI Chat feature
     * 
     * @param {Array} messages - Array of {role: 'user'|'model', content: string, images?: Array<{mimeType: string, data: string}>}
     * @param {string} systemInstruction - System instruction
     * @returns {Promise<object>} - AI response
     */
    async generateChatResponse(messages, systemInstruction = '') {
        if (!this.isConfigured()) {
            throw new Error('Vertex AI is not configured');
        }

        try {
            // Convert messages to Vertex AI format
            const history = messages.slice(0, -1).map(msg => {
                const parts = [{ text: msg.content }];

                // Add images if present in history
                if (msg.images && Array.isArray(msg.images)) {
                    msg.images.forEach(img => {
                        parts.push({
                            inlineData: {
                                mimeType: img.mimeType,
                                data: img.data // Base64 string
                            }
                        });
                    });
                }

                return {
                    role: msg.role === 'user' ? 'user' : 'model',
                    parts: parts
                };
            });

            const lastMsg = messages[messages.length - 1];
            const lastMessageContent = [{ text: lastMsg.content }];

            // Add images to the current message if present
            if (lastMsg.images && Array.isArray(lastMsg.images)) {
                lastMsg.images.forEach(img => {
                    lastMessageContent.push({
                        inlineData: {
                            mimeType: img.mimeType,
                            data: img.data
                        }
                    });
                });
            }

            // Start chat with history
            const chat = this.flashModel.startChat({
                history: history,
                systemInstruction: systemInstruction ? {
                    parts: [{ text: systemInstruction }]
                } : undefined
            });

            const result = await chat.sendMessage(lastMessageContent);
            const response = result.response;
            const content = response.candidates[0].content.parts[0].text;

            return {
                success: true,
                content: content,
                model: this.MODELS.FLASH,
                usage: response.usageMetadata || null
            };
        } catch (error) {
            console.error('❌ Chat Error:', error.message);
            throw new Error('Chat generation failed: ' + error.message);
        }
    }

    /**
     * Parse JSON from AI response (for flashcards, quizzes, mind maps)
     * 
     * @param {string} content - Raw AI response text
     * @returns {object|array} - Parsed JSON
     */
    parseJSONResponse(content) {
        try {
            // Ensure content is a string
            let textContent = content;
            if (typeof content !== 'string') {
                // If it's already an object, return it
                if (typeof content === 'object' && content !== null) {
                    return content;
                }
                // Convert to string
                textContent = String(content);
            }

            // Remove markdown code blocks if present
            let cleanedContent = textContent
                .replace(/```json\s*/gi, '')
                .replace(/```\s*/gi, '')
                .trim();

            return JSON.parse(cleanedContent);
        } catch (error) {
            const preview = typeof content === 'string' ? content.substring(0, 200) : JSON.stringify(content).substring(0, 200);
            console.error('Failed to parse AI JSON response:', preview);
            throw new Error('AI returned invalid JSON format. Please try again.');
        }
    }

    /**
     * Streaming response for chat (Server-Sent Events)
     * Use for real-time chat experience
     * 
     * @param {string} prompt - User prompt
     * @param {string} systemInstruction - System instruction
     * @returns {Promise<AsyncIterable>} - Response stream
     */
    async streamWithFlash(prompt, systemInstruction = '') {
        if (!this.isConfigured()) {
            throw new Error('Vertex AI is not configured');
        }

        try {
            const request = {
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: prompt }]
                    }
                ]
            };

            if (systemInstruction) {
                request.systemInstruction = {
                    parts: [{ text: systemInstruction }]
                };
            }

            const streamingResult = await this.flashModel.generateContentStream(request);

            return streamingResult.stream;
        } catch (error) {
            console.error('❌ Streaming Error:', error.message);
            throw new Error('Streaming failed: ' + error.message);
        }
    }
}

// Export singleton instance
module.exports = new VertexAIClient();