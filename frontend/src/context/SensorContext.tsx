"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// --- Types ---
export interface SensorData {
    timestamp: string;
    vibration: number;       // Hz
    rockMoisture: number;    // %
    soilMoisture: number;    // % (VWC)
    slopeAngle: number;      // Degrees
    waterLevel: number;      // m (Added)
    rainfallFrom: number;    // mm/h
    rainfallTo: number;      // mm/h (Forecast)
    temperature: number;     // Celsius
    humidity: number;        // %
    pressure: number;        // hPa
    battery: number;         // %
    signalStrength: number;  // dBm
}

export interface PredictionResult {
    landslideRisk: number;   // 0-100%
    floodRisk: number;       // 0-100%
    message: string;
    alertLevel: 'NOMINAL' | 'MODERATE' | 'CRITICAL';
    timestamp?: string;
    forecast?: string;       // Added for trend-based warnings
}

interface SensorContextType {
    data: SensorData | null;
    history: SensorData[];
    prediction: PredictionResult | null;
    predictionHistory: PredictionResult[];

    // Replay System
    isReplay: boolean;
    replayIndex: number;
    toggleReplay: () => void;
    seekReplay: (index: number) => void;
}

const SensorContext = createContext<SensorContextType | undefined>(undefined);

export function SensorProvider({ children }: { children: ReactNode }) {
    // Try to seed from localStorage so navigation doesn't flash "Connecting..."
    const [liveData, setLiveData] = useState<SensorData | null>(() => {
        try {
            const saved = localStorage.getItem('shield_last_data');
            return saved ? JSON.parse(saved) : null;
        } catch { return null; }
    });
    const [history, setHistory] = useState<SensorData[]>([]);
    const [livePrediction, setLivePrediction] = useState<PredictionResult | null>(() => {
        try {
            const saved = localStorage.getItem('shield_last_prediction');
            return saved ? JSON.parse(saved) : null;
        } catch { return null; }
    });
    const [predictionHistory, setPredictionHistory] = useState<PredictionResult[]>([]);

    // Replay State
    const [isReplay, setIsReplay] = useState(false);
    const [replayIndex, setReplayIndex] = useState(0);

    // --- Fetch Initial History (6 Hours) ---
    const fetchInitialHistory = async () => {
        try {
            console.log("[SENSOR] Fetching initial history...");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/history`);
            console.log(`[SENSOR] history response status: ${res.status}`);

            if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch history`);
            const json = await res.json();

            const initialHistory: SensorData[] = [];
            const initialPredHistory: PredictionResult[] = [];

            json.history.forEach((item: any) => {
                // Safety check: skip if item or item.data is missing
                if (!item || !item.data) return;

                initialHistory.push(item.data as SensorData);
                initialPredHistory.push({
                    ...item.prediction,
                    timestamp: item.data.timestamp
                } as PredictionResult);
            });

            setHistory(initialHistory);
            setPredictionHistory(initialPredHistory);

            // --- DEBUG CONSOLE ---
            console.log(`[SENSOR] Initial History Loaded: ${initialHistory.length} points.`);

            if (initialHistory.length > 0) {
                setLiveData(initialHistory[initialHistory.length - 1]);
                setLivePrediction(initialPredHistory[initialPredHistory.length - 1]);
            }
        } catch (error) {
            console.error("Error loading initial history:", error);
        }
    };

    // --- Fetch Live Data from Python API ---
    const fetchLiveData = async () => {
        try {
            console.log("[SENSOR] Fetching live-data...");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/live-data`);
            console.log(`[SENSOR] live-data response status: ${res.status}`);

            if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch sensor data`);

            const json = await res.json();
            const newData = json.data as SensorData;
            const newPred = { ...json.prediction, timestamp: newData.timestamp } as PredictionResult;

            setLiveData(newData);
            setLivePrediction(newPred);

            // Persist to localStorage so navigation between pages is instant
            try {
                localStorage.setItem('shield_last_data', JSON.stringify(newData));
                localStorage.setItem('shield_last_prediction', JSON.stringify(newPred));
            } catch { /* ignore storage errors */ }

            // Update Sensor History (Keep last 10,800 points = 6 hours)
            setHistory(prev => {
                const newHistory = [...prev, newData];
                return newHistory.slice(-10800);
            });

            // Update Prediction History
            setPredictionHistory(prev => {
                const newHistory = [...prev, newPred];
                return newHistory.slice(-10800);
            });

            // --- DEBUG CONSOLE ---
            console.log(`[SENSOR] Data Received: Vib=${newData.vibration.toFixed(3)}, Tilt=${newData.slopeAngle.toFixed(2)}, Moist=${newData.soilMoisture}%`);

        } catch (error) {
            console.error("API Error in SHIELD Dashboard:", error);
        }
    };

    // --- Lifecycle ---
    useEffect(() => {
        console.log("SensorProvider MOUNTED");
        let interval: ReturnType<typeof setInterval> | null = null;

        fetchInitialHistory().then(() => {
            fetchLiveData();
            interval = setInterval(fetchLiveData, 3000);
        });

        return () => {
            console.log("SensorProvider UNMOUNTING - clearing interval");
            if (interval) clearInterval(interval);
        };
    }, []);

    // --- Replay Controls ---
    const toggleReplay = () => {
        if (!isReplay && history.length > 0) {
            setReplayIndex(history.length - 1);
        }
        setIsReplay(!isReplay);
    };

    const seekReplay = (index: number) => {
        if (index >= 0 && index < history.length) {
            setReplayIndex(index);
        }
    };

    // --- Derived Data for UI ---
    // If in replay mode, return data from history. Else return live data.
    const displayData = isReplay && history[replayIndex] ? history[replayIndex] : liveData;
    const displayPrediction = isReplay && predictionHistory[replayIndex]
        ? predictionHistory[replayIndex]
        : livePrediction;

    return (
        <SensorContext.Provider value={{
            data: displayData,
            history,
            prediction: displayPrediction,
            predictionHistory,
            isReplay,
            replayIndex,
            toggleReplay,
            seekReplay
        }}>
            {children}
        </SensorContext.Provider>
    );
}

export function useSensor() {
    const context = useContext(SensorContext);
    if (!context) {
        throw new Error('useSensor must be used within a SensorProvider');
    }
    return context;
}
