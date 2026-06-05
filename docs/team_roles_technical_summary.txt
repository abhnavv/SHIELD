# SHIELD Project: Team Roles & Technical Summary (Consolidated)

| Team Member | Module/Function | Frameworks & Languages | Key APIs / Endpoints | Implementation Details |
| :--- | :--- | :--- | :--- | :--- |
| **Lulu** | **Auth & User Mgmt** | Firebase Auth/Firestore, TypeScript, Next.js | `onAuthStateChanged`, `signInWithEmailAndPassword`, `createUserWithEmailAndPassword` | Secure login/signup with role-based access control (RBAC) and auto-healing profiles. |
| **Lulu** | **Data Analysis** | Recharts, React Context | `SensorContext.tsx` | Visualizing historical trends and current sensor state on the frontend. |
| **Sreehari** | **Vibration** | Python (FastAPI), TensorFlow | `/live-data`, `/predict_realtime` | Seismic frequency monitoring (Hz) and impact on simulated water level. |
| **Sreehari** | **Rainfall** | Python, NumPy | Derived Logic in `api.py` | Precipitation tracking derived from soil moisture for consistency. |
| **Sreehari** | **Soil Moisture** | Python, Scikit-Learn | `/live-data`, `/history` | Hydro-saturation monitoring and critical flood risk mapping. |
| **Adidev** | **LSTM Interaction** | TensorFlow/Keras, Python | `api.py` (line 196) | Stacked LSTM neural core managing 30-sample sliding window inference. |
| **Adidev** | **Hardware Bridge** | C++ (Arduino/ESP), JSON | `/predict_realtime` (POST) | Asynchronous sensor data ingestion and ESP32-to-Backend synchronization. |
| **Admin (You)** | **Overall Dashboard** | Next.js, Tailwind CSS | `/live-data`, `/status` | Centralized command center for risk assessment and system telemetry. |
| **Admin (You)** | **3D Digital Twin** | Three.js, React Three Fiber | `Scene.tsx`, `Terrain.tsx` | Real-time geospatial visualization of terrain and sensor network. |
| **Admin (You)** | **Alerts & Plans** | Firebase, Lucide Icons | `AlertBanner.tsx`, `RiskGauge.tsx` | Proactive hazard hierarchy (Nominal, Moderate, Critical) and evacuation planning. |
| **Integration** | **Full-Stack Bridge** | Context API, FastAPI | `SensorContext.tsx` (Polling) | Seamless state synchronization between AI backend and React frontend. |
