# SHIELD Project: Comprehensive Admin Documentation

This documentation is tailored for the project leads and administrators, covering the core ecosystem of the SHIELD platform, including 3D visualization, advanced monitoring, and emergency response protocols.

---

## 🖥️ Intelligent Dashboard (Command Center)

The main dashboard serves as the central hub for real-time situational awareness.

### **Core Functionalities**
- **KPI Command Center**: Instant visibility into Rainfall Intensity, River Levels, Soil Saturation, and Ambient Temperature.
- **AI Risk Assessment**: Dual-engine probability gauges for **Flood** and **Landslide** risks, powered by LSTM neural inference.
- **Live Trend Analysis**: High-fidelity streaming charts tracking precipitation and water level movements over time.
- **System Telemetry**: Real-time health monitoring of the sensor network, including node battery levels and wireless signal strength (dBm).

---

## 📐 Slope Stability Monitoring

Slope monitoring is the primary indicator of structural ground failure.

### **Implementation Details**
- **Backend Logic**: The system monitors the `tilt` or `slopeAngle` from specialized sensors. The backend handles smoothing and provides the baseline for stability analysis.
- **Visualization**: The `SlopePage` provides detailed angular analysis and peak-hold monitoring to detect even minor creeping movements in the terrain.
- **Critical Thresholds**:
    - **Safe**: < 5.0° (Baseline stability).
    - **Advisory**: 5.0° - 15.0° (Potential creep detected).
    - **Critical**: > 25.0° (Imminent slope failure).

---

## 🌐 3D Digital Twin Technology

The platform features a high-performance **Geospatial Digital Twin** that provides a virtual replica of the monitored area.

### **Technologies Used**
- **Graphics Engine**: `Three.js` + `React Three Fiber`.
- **Visualization Mode**: Hybrid 3D terrain with a Wireframe Grid overlay for enhanced perception of depth and ground shift.
- **Functional Features**:
    - **Procedural Displacement**: Uses heightmap data to model the terrain's topography.
    - **Real-time Synchronization**: Reflects sensor locations and hazard status directly in the 3D space.
    - **Fullscreen Projection**: Optimized for mission control room displays.

---

## 🚨 Alerts & Disaster Pre-Planning

SHIELD implements a proactive emergency management system designed to minimize loss of life and property.

### **Alert Architecture**
- **Automated Hierarchy**:
    - **NOMINAL (Green)**: System operating normally.
    - **MODERATE (Yellow)**: Enhanced monitoring; advisory alerts sent to technical teams.
    - **CRITICAL (Red)**: Imminent threat; triggers audio sirens and global emergency notifications.
- **Disaster Plans**:
    - Integrated logic for **Evacuation Routing** based on hazard locations.
    - **Pre-Planning Tools**: Interactive checklists and coordination protocols for local emergency responders.
- **Alert Logs**: Complete historical record of all triggered events for post-disaster analysis.

---

## 🛠️ Summary Matrix for Project Leads

| Module | Core Technology | Primary Data Source | Business Goal |
| :--- | :--- | :--- | :--- |
| **Command Center**| Next.js / Tailwind | Aggregated API Stream | Real-time Awareness |
| **Slope Analytics**| Recharts / Python | Inclinometer Nodes | Structural Stability |
| **Digital Twin** | Three.js / R3F | Geospatial Data | Visual Verification |
| **Alert System** | Firebase / Lucide | AI Prediction Core | Life Safety |
