# SHIELD Project: Management Sheet Mapping Guide

Use the following data to fill in your project management sheet. I have organized it to match the tables in the uploaded image.

---

## 📅 Table 1: ProjectBoard
| MainTaskID | MainTaskDescription | Status | TargetSprint | EstimatedWeeks |
| :--- | :--- | :--- | :--- | :--- |
| 1 | AI Neural Core & Predictive Engine | COMPLETED | Sprint 1 | 4 |
| 2 | Full-Stack Dashboard & 3D Visualization | COMPLETED | Sprint 2 | 3 |
| 3 | Multi-Role Authentication & Security | COMPLETED | Sprint 3 | 2 |
| 4 | Hardware-to-API Integration (ESP32) | COMPLETED | Sprint 4 | 2 |

---

## 🏃 Table 2: SprintBoard
| TaskID | TaskDescription | MainTaskID | SprintID | TaskResponsible | Status | TaskType |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1.1 | LSTM Architecture & Training | 1 | Sprint 1 | Adidev | DONE | AI |
| 1.2 | FastAPI Integration Endpoints | 1 | Sprint 1 | Adidev | DONE | BACKEND |
| 2.1 | Base Dashboard & Stat Cards | 2 | Sprint 2 | User (Admin) | DONE | UI |
| 2.2 | 3D Terrain Scene (Three.js) | 2 | Sprint 2 | User (Admin) | DONE | RESEARCH |
| 3.1 | Firebase Auth & Context Bridge | 3 | Sprint 3 | Lulu | DONE | CODE |
| 3.2 | Firestore User Profiles & RBAC | 3 | Sprint 3 | Lulu | DONE | CODE |
| 4.1 | Vibration, Rainfall, Moisture Logic| 4 | Sprint 4 | Sreehari | DONE | CODE |
| 4.2 | ESP32 POST & Buffer Sequence | 4 | Sprint 4 | Adidev | DONE | SYSTEM |

---

## 🔗 Table 3: Interfaces
| InterfaceID | Description |
| :--- | :--- |
| **REST_API_IFACE** | Standardized JSON communication between Backend and Dashboard. |
| **IOT_POST_IFACE** | Secure sensor data ingestion endpoint for hardware nodes. |
| **AUTH_SVC_IFACE** | Integration bridge for Firebase Authentication services. |
| **STATE_CTX_IFACE** | Internal React Context bridge for global sensor data flow. |

---

## 🏗️ Table 4: Components
| ComponentID | Description | ProvidedInterfaces | RequiredInterfaces |
| :--- | :--- | :--- | :--- |
| **APP_FRONTEND** | Next.js Dashboard Application | UI_VIEWS | REST_API_IFACE, AUTH_SVC_IFACE |
| **NEURAL_BACKEND**| FastAPI Python Server | REST_API_IFACE, IOT_POST_IFACE | FILE_SYSTEM (Model Load) |
| **HARDWARE_NODE** | ESP32 IoT Sensor Module | SENSOR_FEED | IOT_POST_IFACE |

---

## 📦 Table 5: Modules
| ModuleID | Description | ComponentID | ProvidedInterfaces |
| :--- | :--- | :--- | :--- |
| **AUTH_CTRL** | User Security & Session Management | APP_FRONTEND | AUTH_SVC_IFACE |
| **SENSOR_HUB** | Live Telemetry & Polling Logic | APP_FRONTEND | STATE_CTX_IFACE |
| **LSTM_ENGINE** | Neural Inference Logic | NEURAL_BACKEND | REST_API_IFACE |
| **FIRMWARE** | ESP32 Data Acquisition | HARDWARE_NODE | IOT_POST_IFACE |
