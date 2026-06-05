# 🛡️ SHIELD: Project Presentation Brief
> **Project Goal**: To provide a 72-hour early warning system for landslides using sequence-aware Deep Learning (LSTM) and real-time sensor analytics.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph "Hardware Layer (Simulation)"
        S[IoT Sensors: Vibration, Tilt, Moisture]
    end

    subgraph "Backend Layer (Python/FastAPI)"
        API[FastAPI Endpoint]
        BUF[Data Buffer - Sequence of 30]
        LSTM[LSTM Neural Model]
        API --> BUF
        BUF --> LSTM
    end

    subgraph "Frontend Layer (Next.js 16)"
        D[Main Dashboard]
        M[3D Terrain Map]
        G[GeoBot Assistant]
    end

    S -->|Stream| API
    LSTM -->|Risk Probability| D
    API -->|Real-time Data| D
    API -->|Context| G
```

---

## 🚀 Core Features Matrix

| Feature | Description | Key Achievement |
| :--- | :--- | :--- |
| **LSTM Prediction** | Sequence analysis of soil and vibration data. | 72-hour lead time on disasters. |
| **Digital Twin** | Real-time 3D terrain visualization. | Visual ground movement tracking. |
| **GeoBot AI** | Interactive assistant for sensor queries. | Simplifying complex data for users. |
| **Global Alert** | Visual and Audio (Siren) emergency triggers. | Latency-free hazard notification. |

---

## 🛠️ Technical Implementation

### **Frontend Architecture** (`/frontend`)
*Built with Next.js 16 & TypeScript for ultimate performance.*

*   **Framework**: Next.js (App Router)
*   **Charts**: `Recharts` (Live streaming data)
*   **3D Map**: `React Three Fiber` + `Three.js`
*   **Motion**: `Framer Motion` (HUD Aesthetics)
*   **Styling**: `Tailwind CSS` + `Custom Glassmorphism`

### **Backend & AI Neural Core** (`/backend`)
*Built with Python (FastAPI) for high-speed inference.*

*   **API Framework**: `FastAPI` (Python 3.10+)
*   **Neural Network**: `TensorFlow` (LSTM Architecture)
*   **Real-time Logic**: `NumPy` & `Pandas`
*   **Web Server**: `Uvicorn`

---

## 📊 Dashboard Menu Breakdown

### 1. **Live Feed (Main)**
- **Tech**: Recharts, Lucide Icons.
- **Explain**: "This is where we see the pulse of the mountain. Every gauge represents a real-time sensor value processed through our AI."

### 2. **Analytics (Sensors)**
- **Tech**: React Hooks (State Management), Tailwind CSS.
- **Explain**: "Detailed history and spectral analysis for Vibration, Slope Stability, Moisture, and Rainfall."

### 3. **3D Scene (Digital Twin)**
- **Tech**: React Three Fiber.
- **Explain**: "A virtual replica of the terrain. The wireframe grid allows us to see even millimeter-level ground shifts."

### 4. **Neural Assistant (GeoBot)**
- **Tech**: Python API communication.
- **Explain**: "Our AI can explain why a value is high. It acts as the bridge between technical data and human decision-making."

---

## 🎙️ Presentation Pro-Tips
1.  **Start with the 'Why'**: Mention that traditional alerts are too slow; **SHIELD** sees the future with history.
2.  **Highlight the 'Digital Twin'**: Show the 3D map; it's the biggest visual "wow" factor.
3.  **The Final Hook**: "We aren't just reading data; we're preventing disasters before they happen."
