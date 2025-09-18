const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        const body = JSON.parse(event.body);
        console.log('Received request body:', body);
        
        // Handle both formats: imageData (from frontend) and image+mimeType (from server)
        let base64Data, mimeType;
        
        if (body.imageData) {
            // Frontend format: data:image/jpeg;base64,/9j/4AAQ...
            const imageData = body.imageData;
            if (!imageData || !imageData.startsWith('data:image/')) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ error: 'Invalid image data format' })
                };
            }
            
            // Extract mime type and base64 data
            const matches = imageData.match(/^data:image\/([a-z]+);base64,(.+)$/);
            if (!matches) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ error: 'Invalid image data format' })
                };
            }
            
            mimeType = `image/${matches[1]}`;
            base64Data = matches[2];
        } else if (body.image && body.mimeType) {
            // Server format: separate image and mimeType
            base64Data = body.image;
            mimeType = body.mimeType;
        } else {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'No image provided' })
            };
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ error: 'API key not configured' })
            };
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Analyze this image and create a beautiful, rhythmic poem inspired by what you see. 
The poem should:
- Have consistent rhythm and meter (like iambic pentameter or tetrameter)
- Include rhyme schemes (ABAB, AABB, or ABCB patterns)
- Be 8-16 lines long with musical flow
- Capture the mood, colors, subjects, and atmosphere of the image
- Use vivid imagery and metaphors that flow rhythmically
- Have a lyrical, song-like quality with natural cadence
- Be emotionally resonant with rhythmic emphasis
- Not mention that it's generated from an image

Focus on creating verses that have a natural beat and rhythm when read aloud.
Make the words dance together with consistent syllable patterns and flowing rhymes.
Create something that sounds beautiful when spoken and captures the essence of this moment through rhythm.`;

        const imagePart = {
            inlineData: {
                data: base64Data,
                mimeType: mimeType
            }
        };

        const result = await model.generateContent([prompt, imagePart]);
        const poem = result.response.text();

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ poem })
        };

    } catch (error) {
        console.error('Error generating poem:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ 
                error: 'Failed to generate poem',
                details: error.message 
            })
        };
    }
};
