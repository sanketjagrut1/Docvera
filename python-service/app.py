import streamlit as st
import pickle
import pandas as pd

# -----------------------
# Load the trained model
# -----------------------
# Corrected (assuming all files are in the same folder)
with open("symptom_model.pkl", "rb") as f:
    model = pickle.load(f)

# Load dataset again to get the column names for mapping
df = pd.read_csv("MediLink_Symptom_Chatbot_Dataset_Updated.csv")
categorical_cols = ["disease", "doctor_type", "urgency"]
df_encoded = pd.get_dummies(df, columns=categorical_cols, dtype=int)

# Save label names (targets)
target_columns = df_encoded.drop(["symptom_text"], axis=1).drop("symptom_textHash", axis=1, errors="ignore").columns

st.title("🩺 Symptom Chatbot - Disease, Doctor & Urgency Prediction")

# -----------------------
# Input from user
# -----------------------
user_input = st.text_area("Enter symptoms (comma separated):")

if st.button("Predict"):
    if user_input.strip():
        # Convert text into hash (same way as training)
        symptom_hash = abs(hash(user_input)) % (10 ** 8)

        # Predict
        y_pred = model.predict([[symptom_hash]])[0]

        # Convert prediction (0/1 array) into DataFrame
        pred_df = pd.DataFrame([y_pred], columns=target_columns)

        # Extract predicted labels
        predicted_disease = [col.replace("disease_", "") for col in pred_df.columns if col.startswith("disease_") and pred_df[col].iloc[0] == 1]
        predicted_doctor = [col.replace("doctor_type_", "") for col in pred_df.columns if col.startswith("doctor_type_") and pred_df[col].iloc[0] == 1]
        predicted_urgency = [col.replace("urgency_", "") for col in pred_df.columns if col.startswith("urgency_") and pred_df[col].iloc[0] == 1]

        # Display results
        st.subheader("🔹 Prediction Results:")
        st.write(f"**Disease:** {', '.join(predicted_disease) if predicted_disease else 'Not Found'}")
        st.write(f"**Doctor Type:** {', '.join(predicted_doctor) if predicted_doctor else 'Not Found'}")
        st.write(f"**Urgency:** {', '.join(predicted_urgency) if predicted_urgency else 'Not Found'}")

    else:
        st.warning("⚠️ Please enter symptoms before prediction.")
