const MindMap = require('../models/MindMap');
const vertexAIClient = require('../config/vertexAI');

/**
 * Generate a mind map using AI
 */
exports.generateMindMap = async (req, res) => {
    try {
        const { topic, context } = req.body;
        const userId = req.user._id;

        if (!topic) {
            return res.status(400).json({ error: 'Topic is required' });
        }

        if (!vertexAIClient.isConfigured()) {
            return res.status(503).json({ error: 'AI service not available' });
        }

        // Prompt for Gemini
        const systemInstruction = `You are a visual learning expert. Create a hierarchical mind map structure for the given topic. 
        Output MUST be a valid JSON object with a single root node "data".
        
        The structure should be:
        {
          "data": {
            "id": "root",
            "label": "Topic Name",
            "children": [
              {
                "id": "unique_id_1",
                "label": "Subtopic 1",
                "children": [...]
              }
            ]
          }
        }
        
        Detailed rules:
        1. Break down the topic into 3-5 main branches.
        2. Each main branch should have 2-4 sub-branches.
        3. Keep labels concise (1-5 words).
        4. Ensure strictly valid JSON.
        `;

        const userPrompt = `Topic: ${topic}\nContext: ${context || 'General overview'}`;

        // Use Flash model for speed
        console.log('🧠 [MindMap] Calling Vertex AI Flash...');
        const aiResponse = await vertexAIClient.generateWithFlash(userPrompt, systemInstruction);
        console.log('🧠 [MindMap] AI Response received:', typeof aiResponse, aiResponse?.success);

        // Extract the content string from the response object
        const contentText = aiResponse.content || aiResponse;
        console.log('🧠 [MindMap] Content text type:', typeof contentText);
        console.log('🧠 [MindMap] Content preview:', typeof contentText === 'string' ? contentText.substring(0, 200) : 'NOT A STRING');

        const parsedData = vertexAIClient.parseJSONResponse(contentText);
        console.log('🧠 [MindMap] Parsed data:', parsedData ? 'success' : 'null');

        if (!parsedData || !parsedData.data) {
            console.error('🧠 [MindMap] Invalid parsed data:', parsedData);
            throw new Error('Failed to parse AI response for mind map');
        }

        // Save to DB
        console.log('🧠 [MindMap] Saving to database...');
        const mindMap = new MindMap({
            userId,
            title: topic,
            topic: topic,
            data: parsedData.data,
            rawContent: contentText
        });

        await mindMap.save();
        console.log('🧠 [MindMap] Saved successfully:', mindMap._id);

        res.status(201).json({
            success: true,
            mindMapId: mindMap._id,
            data: mindMap.data
        });

    } catch (error) {
        console.error('🧠 [MindMap] Generation Error:', error.message);
        console.error('🧠 [MindMap] Full Error:', error);
        res.status(500).json({ error: 'Failed to generate mind map', details: error.message });
    }
};

/**
 * Get all mind maps for user
 */
exports.getMindMaps = async (req, res) => {
    try {
        const mindMaps = await MindMap.find({ userId: req.user._id })
            .select('title topic createdAt')
            .sort({ createdAt: -1 });

        res.json(mindMaps);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch mind maps' });
    }
};

/**
 * Get a specific mind map
 */
exports.getMindMap = async (req, res) => {
    try {
        const mindMap = await MindMap.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!mindMap) {
            return res.status(404).json({ error: 'Mind map not found' });
        }

        res.json(mindMap);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch mind map' });
    }
};

/**
 * Save manual changes to a mind map
 */
exports.saveMindMap = async (req, res) => {
    try {
        const { id, data } = req.body;

        let mindMap;
        if (id) {
            // Update existing
            mindMap = await MindMap.findOne({ _id: id, userId: req.user._id });
            if (!mindMap) return res.status(404).json({ error: 'Mind map not found' });

            mindMap.data = data;
        } else {
            // Should usually use generate, but allow save new for manual creation
            return res.status(400).json({ error: 'Use generate for new maps or provide ID to update' });
        }

        await mindMap.save();
        res.json({ success: true, mindMap });

    } catch (error) {
        res.status(500).json({ error: 'Failed to save mind map' });
    }
};

exports.deleteMindMap = async (req, res) => {
    try {
        await MindMap.deleteOne({ _id: req.params.id, userId: req.user._id });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete mind map' });
    }
};
