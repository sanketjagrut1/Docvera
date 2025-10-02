#This file will contain a single function that takes symptoms and returns the prediction results.

# prediction_service.py

import pickle
import pandas as pd
import os

# --- Helper function for path handling ---
def get_path(filename):
    # This assumes the model and CSV are in the same directory as this script.
    return os.path.join(os.path.dirname(__file__), filename)

# --- Load Model and Data ---
try:
    # Use relative paths for better portability
    with open(get_path("symptom_model.pkl"), "rb") as f:
        model = pickle.load(f)

    df = pd.read_csv(get_path("MediLink_Symptom_Chatbot_Dataset_Updated.csv"))
    
    # Re-create the target columns exactly as done during model training (in model.py)
    categorical_cols = ["disease", "doctor_type", "urgency"]
    df_encoded = pd.get_dummies(df, columns=categorical_cols, dtype=int)
    
    # Save label names (targets)
    # The columns to drop must be consistent with the model training process
    target_columns = df_encoded.drop(["symptom_text", "symptom_textHash"], axis=1, errors='ignore').columns

except Exception as e:
    print(f"Error loading model/data: {e}")
    # Consider raising a more critical error or logging this
    target_columns = [] # Fallback
    
def get_prediction(user_input_symptoms: str):
    """
    Takes a string of symptoms and returns the predicted disease, doctor, and urgency.
    """
    if not user_input_symptoms.strip():
        return {
            "disease": "No symptoms provided",
            "doctor": "N/A",
            "urgency": "Low"
        }

    try:
        # Convert text into hash (must be the EXACT same logic as training!)
        symptom_hash = abs(hash(user_input_symptoms)) % (10 ** 8)

        # Predict (model expects a 2D array: [[hash_value]])
        y_pred = model.predict([[symptom_hash]])[0]

        # Convert prediction (0/1 array) into a DataFrame to map back to labels
        pred_df = pd.DataFrame([y_pred], columns=target_columns)

        # Extract predicted labels
        predicted_disease = [
            col.replace("disease_", "") for col in pred_df.columns 
            if col.startswith("disease_") and pred_df[col].iloc[0] == 1
        ]
        predicted_doctor = [
            col.replace("doctor_type_", "") for col in pred_df.columns 
            if col.startswith("doctor_type_") and pred_df[col].iloc[0] == 1
        ]
        predicted_urgency = [
            col.replace("urgency_", "") for col in pred_df.columns 
            if col.startswith("urgency_") and pred_df[col].iloc[0] == 1
        ]

        # Return a dictionary result
        return {
            "disease": predicted_disease[0] if predicted_disease else "Unknown Disease",
            "doctor": predicted_doctor[0] if predicted_doctor else "General Physician",
            "urgency": predicted_urgency[0] if predicted_urgency else "Low"
        }

    except Exception as e:
        print(f"Prediction error: {e}")
        return {
            "disease": "An error occurred during prediction.",
            "doctor": "N/A",
            "urgency": "High (Technical Error)"
        }

# Example usage (for testing)
if __name__ == '__main__':
    test_symptoms = "fever, headache, chills"
    result = get_prediction(test_symptoms)
    print(f"Symptoms: {test_symptoms}")
    print(f"Result: {result}")