# api.py
#This file will create a URL endpoint that your website's JavaScript can call.

from flask import Flask, request, jsonify
from flask_cors import CORS # Needed if your website is on a different domain/port
from prediction_service import get_prediction

app = Flask(__name__)
# Enable CORS for cross-domain requests from your website
CORS(app) 

@app.route('/predict_symptoms', methods=['POST'])
def predict_symptoms():
    # Ensure the request contains JSON data
    data = request.get_json()
    if not data or 'symptoms' not in data:
        return jsonify({"error": "Missing 'symptoms' in request body."}), 400

    symptoms = data['symptoms']
    
    # Call the core prediction function
    prediction_result = get_prediction(symptoms)
    
    # Return the results as a JSON response
    return jsonify(prediction_result)

# if __name__ == '__main__':
#     # You can change the port if needed (e.g., port 5000)
#     app.run(debug=True)

if __name__ == '__main__':
    # Force Flask to listen on the IPv4 address (127.0.0.1)
    app.run(debug=True, host='127.0.0.1', port=5000)