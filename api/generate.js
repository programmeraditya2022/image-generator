import fetch from 'node-fetch';

export default async function handler(request, response) {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        response.status(500).json({ error: 'API key is not configured.' });
        return;
    }

    if (request.method !== 'POST') {
        response.status(405).json({ error: 'Method Not Allowed' });
        return;
    }

    try {
        const { prompt, sampleCount, aspectRatio } = request.body;

        if (!prompt) {
            response.status(400).json({ error: 'Prompt is required.' });
            return;
        }

        const apiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instances: { prompt: prompt },
                    parameters: { sampleCount: sampleCount, aspectRatio: aspectRatio },
                }),
            }
        );

        if (!apiResponse.ok) {
            const errorText = await apiResponse.text();
            console.error('API call failed:', apiResponse.status, errorText);
            response.status(apiResponse.status).json({ error: 'API call failed.', details: errorText });
            return;
        }

        const data = await apiResponse.json();
        
        if (data.predictions && data.predictions.length > 0) {
            const imageBytes = data.predictions.map(pred => pred.bytesBase64Encoded);
            response.status(200).json({ imageBytes: imageBytes });
        } else {
            response.status(500).json({ error: 'No image data received from the API.' });
        }
    } catch (error) {
        console.error('Serverless function error:', error);
        response.status(500).json({ error: 'Internal Server Error' });
    }
}
