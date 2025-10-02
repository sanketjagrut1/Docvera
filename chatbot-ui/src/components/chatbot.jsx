// // Example: chatbot-ui-test/src/Chatbot.jsx
// import React, { useState } from 'react';

// function Chatbot() {
//     const [symptoms, setSymptoms] = useState('');
//     const [prediction, setPrediction] = useState(null);
//     const [loading, setLoading] = useState(false);

//     const handleSubmit = async () => {
//         setLoading(true);
//         setPrediction(null);

//         // ⚠️ IMPORTANT: Call your new Express Proxy on port 5001
//         const API_URL = 'http://localhost:5001/api/predict';

//         try {
//             const response = await fetch(API_URL, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ symptoms }),
//             });

//             const data = await response.json();
            
//             if (response.ok) {
//                 setPrediction(data);
//             } else {
//                 setPrediction({ error: data.error || 'Prediction failed' });
//             }

//         } catch (error) {
//             setPrediction({ error: 'Cannot connect to server.' });
//         } finally {
//             setLoading(false);
//         }
//     };

//     const getUrgencyColor = (urgency) => {
//         if (urgency === 'High') return 'red';
//         if (urgency === 'Medium') return 'orange';
//         return 'green';
//     };

//     return (
//         <div>
//             <h1>Standalone Symptom Checker</h1>
//             <textarea 
//                 rows="4" 
//                 placeholder="Enter symptoms (e.g., headache, fever)" 
//                 value={symptoms} 
//                 onChange={(e) => setSymptoms(e.target.value)}
//             />
//             <button onClick={handleSubmit} disabled={loading || !symptoms.trim()}>
//                 {loading ? 'Predicting...' : 'Get Recommendation'}
//             </button>

//             {prediction && (
//                 <div style={{ marginTop: '20px', border: '1px solid #ccc', padding: '15px' }}>
//                     {prediction.error ? (
//                         <p style={{ color: 'red' }}>Error: {prediction.error}</p>
//                     ) : (
//                         <>
//                             <p><strong>Predicted Disease:</strong> {prediction.disease}</p>
//                             <p><strong>Recommended Doctor:</strong> {prediction.doctor}</p>
//                             <p><strong>Urgency Level:</strong> 
//                                 <span style={{ color: getUrgencyColor(prediction.urgency), fontWeight: 'bold' }}>
//                                     {prediction.urgency}
//                                 </span>
//                             </p>
//                         </>
//                     )}
//                 </div>
//             )}
//         </div>
//     );
// }

// export default Chatbot;
import './chatBot.css'
import React, { useState } from 'react';
// Assume you are using Axios or native fetch for the API call
// For this example, we'll use a placeholder API call
 // Don't forget to create this CSS file!

// --- Custom Components for Cleanliness ---

// Component to display a single message bubble
const MessageBubble = ({ text, isUser, type = 'text' }) => (
    <div className={`message-row ${isUser ? 'user' : 'bot'}`}>
        <div className={`message-bubble ${type}`}>
            {text}
        </div>
    </div>
);

// Component to render the final prediction card
const PredictionCard = ({ data, loading }) => {
    if (loading) {
        return <div className="prediction-card loading">Thinking...</div>;
    }
    if (data.error) {
        return <div className="prediction-card error">Error: {data.error}</div>;
    }

    const getUrgencyColor = (urgency) => {
        if (urgency === 'High') return '#dc3545'; // Red
        if (urgency === 'Medium') return '#ffc107'; // Yellow/Orange
        return '#28a745'; // Green
    };

    return (
        <div className="prediction-card">
            <h4 className="card-title">🩺 Recommended Action Plan</h4>
            <div className="card-item">
                <span className="item-label">Disease:</span>
                <span className="item-value">{data.disease}</span>
            </div>
            <div className="card-item">
                <span className="item-label">Recommended Specialist:</span>
                <span className="item-value doctor">{data.doctor}</span>
            </div>
            <div className="card-item">
                <span className="item-label">Urgency Level:</span>
                <span 
                    className="item-value urgency" 
                    style={{ backgroundColor: getUrgencyColor(data.urgency) }}
                >
                    {data.urgency}
                </span>
            </div>
            <button className="book-appointment-btn">Book {data.doctor} Appointment</button>
        </div>
    );
};


// --- Main Chatbot Component ---

const initialMessages = [
    { text: "Hello! I'm your Symptom Checker. Please describe your symptoms (e.g., 'fever and headache') to get a recommendation.", isUser: false },
];

const SymptomCheckerChat = () => {
    const [messages, setMessages] = useState(initialMessages);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    // This is the function that talks to your Express API on Port 5001
    const API_URL = 'http://localhost:5001/api/predict'; 

    const handleSubmit = async (e) => {
        e.preventDefault();
        const userSymptom = input.trim();
        if (!userSymptom || loading) return;

        // 1. Add user message
        const newUserMessage = { text: userSymptom, isUser: true };
        setMessages(prev => [...prev, newUserMessage]);
        setInput('');
        setLoading(true);

        // 2. Add temporary bot "thinking" message
        setMessages(prev => [...prev, { text: "Analyzing symptoms...", isUser: false, type: 'loading' }]);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ symptoms: userSymptom }),
            });

            const data = await response.json();

            // 3. Remove "thinking" message and add final results
            setMessages(prev => prev.filter(msg => msg.type !== 'loading'));
            
            if (response.ok) {
                // Add the prediction card as a final bot message
                setMessages(prev => [...prev, { text: <PredictionCard data={data} loading={false} />, isUser: false, type: 'card' }]);
            } else {
                setMessages(prev => [...prev, { text: `Error: ${data.error || 'Failed to get prediction.'}`, isUser: false, type: 'error' }]);
            }

        } catch (error) {
            setMessages(prev => prev.filter(msg => msg.type !== 'loading'));
            setMessages(prev => [...prev, { text: 'Sorry, the prediction service is unavailable.', isUser: false, type: 'error' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatbot-window">
            <header className="chatbot-header">
                Symptom AI Assistant 
            </header>
            
            <div className="message-container">
                {messages.map((msg, index) => (
                    <MessageBubble 
                        key={index} 
                        text={msg.text} 
                        isUser={msg.isUser} 
                        type={msg.type}
                    />
                ))}
                {/* Scroll to bottom logic would be implemented here */}
            </div>

            <form className="input-area" onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your symptoms here..."
                    disabled={loading}
                />
                <button type="submit" disabled={loading || !input.trim()}>
                    {loading ? '...' : 'Send'}
                </button>
            </form>
        </div>
    );
};

export default SymptomCheckerChat;
