# SHIELD Project: Technical Documentation for Lulu

This report provides a detailed overview of the Authentication, User Management, and Data Analysis modules within the SHIELD project.

---

## 🔐 User Authentication & Signup

The authentication system is built on **Firebase Authentication** for secure and scalable user management.

### **Technologies Used**
- **Framework/SDK**: Firebase Auth SDK
- **Language**: TypeScript (Next.js Frontend)
- **State Management**: React Context API (`AuthContext`)

### **Key Functions**
- **Signup (`register`)**: Creates a new user account in Firebase Auth and simultaneously initializes a user profile in Firestore.
- **Login (`login`)**: Supports both **Email** and **Username** login. If a username is provided, the system resolves it to the associated email using Firestore before authenticating with Firebase.
- **Session Management**: Uses `onAuthStateChanged` to maintain persistent user sessions and handle automatic redirects.
- **Auto-Healing**: The context includes logic to automatically create missing Firestore profiles if a user exists in Auth but not in the database.

---

## 👥 User Management

User data and roles are managed using **Google Cloud Firestore**.

### **Technologies Used**
- **Database**: Firebase Firestore (NoSQL)
- **Security**: Firestore Security Rules (defined in `firestore.rules`)
- **Access Control**: Role-Based Access Control (RBAC)

### **Key Components**
- **User Schema**:
    - `uid`: Unique identifier from Firebase Auth.
    - `name`: Full name or username.
    - `email`: User's electronic mail address.
    - `role`: Permission level (`admin` or `user`).
    - `createdAt` / `lastLogin`: Timestamps for tracking activity.
- **Admin Dashboard**: A restricted area (`/admin/users`) for managing the user base and viewing system logs.

---

## 📊 Data Analysis & LSTM Prediction

The heart of the SHIELD project is its predictive engine, which analyzes real-time sensor data to forecast landslide risks.

### **Technologies Used**
- **Language**: Python (Backend), TypeScript (Frontend visualizations)
- **API Framework**: FastAPI
- **Neural Network**: TensorFlow / Keras (LSTM Architecture)
- **Data Libraries**: NumPy, Pandas, Scikit-learn (via Joblib)
- **Visualizations**: Recharts (Frontend)

### **Key Implementation Details**
- **Neural Core (LSTM)**: 
    - Analyzes a **sequence of 30** sensor readings (Vibration, Tilt, Soil Moisture).
    - Uses a Long Short-Term Memory (LSTM) model to detect temporal patterns indicative of ground failure.
- **Real-time Processing**:
    - A **Deque Buffer** in the backend maintains the most recent 30 data points for continuous inference.
    - Predictions are categorized into hazard levels:
        - **NOMINAL**: Low risk.
        - **MODERATE**: Caution required (50%+ probability).
        - **CRITICAL**: Immediate alert (80%+ probability).
- **API Endpoints**:
    - `/live-data`: Streams the latest sensor values and risk probabilities to the dashboard.
    - `/history`: Provides historical data for trend analysis and spectral graphs.
    - `/predict_realtime`: Handles incoming data from IoT devices/simulators and triggers model inference.

---

## 🛠️ Summary Matrix

| Function | Framework/Tool | Language/API | Location |
| :--- | :--- | :--- | :--- |
| **Auth** | Firebase Auth | TypeScript / Firebase SDK | `frontend/src/context/AuthContext.tsx` |
| **User Mgmt** | Firestore | NoSQL / Firestore SDK | `frontend/src/lib/firebase.ts` |
| **Data Analysis** | TensorFlow | Python / FastAPI | `backend/lstm/api.py` |
| **Prediction** | LSTM Model | Python / NumPy | `backend/lstm/landslide_model.h5` |
