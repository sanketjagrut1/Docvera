import pandas as pd
import pickle
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

# Load dataset
df = pd.read_csv("data/MediLink_Symptom_Chatbot_Dataset_Updated.csv")

# Encode categorical columns
categorical_cols = ["disease", "doctor_type", "urgency"]
df_encoded = pd.get_dummies(df, columns=categorical_cols, dtype=int)

# Add hash column
df_encoded['symptom_textHash'] = df['symptom_text'].apply(lambda x: abs(hash(x)) % (10 ** 8))
df_encoded.drop("symptom_text", axis=1, inplace=True)

# Features & target
X = df_encoded[["symptom_textHash"]]
y = df_encoded.drop("symptom_textHash", axis=1)

# Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)

# Train model
model = DecisionTreeClassifier(criterion='gini', random_state=42)
model.fit(X_train, y_train)

# Save model
with open("models/symptom_model.pkl", "wb") as f:
    pickle.dump(model, f)

print("✅ Model trained and saved in models/symptom_model.pkl")
