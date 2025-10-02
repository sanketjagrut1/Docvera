// Example: chatbot-api-test/server.js
const express = require('express');


// Standard fix for modern node-fetch in CommonJS:
const { default: fetch } = require('node-fetch'); 
const cors = require('cors'); // Use cors for standalone testing

const app = express();
const PORT = 5001; // Choose a port that won't conflict with your main app
// const PYTHON_API_URL = 'http://localhost:5000/predict_symptoms'; 
// Force the use of the IPv4 loopback address (127.0.0.1)
const PYTHON_API_URL = 'http://127.0.0.1:5000/predict_symptoms';

app.use(express.json());
app.use(cors()); // Allows your test frontend (React on 3000) to talk to this backend (5001)

app.post('/api/predict', async (req, res) => {
    // ... (Use the same proxy logic as detailed before)
    const { symptoms } = req.body;
    
    try {
        const response = await fetch(PYTHON_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ symptoms })
        });
        
        if (!response.ok) {
            return res.status(500).json({ error: "Prediction service failed." });
        }
        
        const predictionData = await response.json();
        return res.status(200).json(predictionData);

    } catch (error) {
        console.error("Proxy Error:", error.message);
        return res.status(503).json({ error: "Prediction service is unavailable." });
    }
});

app.listen(PORT, () => {
    console.log(`Express Chatbot Proxy running on port ${PORT}`);
});