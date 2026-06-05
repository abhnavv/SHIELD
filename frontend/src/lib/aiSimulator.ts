import { SensorData, PredictionResult } from "./types";

interface AIResponse {
    text: string;
    action?: string; // e.g., 'navigate_map', 'show_alert'
}

export function processQuery(query: string, data: SensorData | null, prediction: PredictionResult | null): AIResponse {
    const q = query.toLowerCase();

    if (!data || !prediction) {
        return { text: "I am currently unable to access the sensor network. Please check system connectivity." };
    }

    // Greetings
    if (q.includes("hello") || q.includes("hi")) {
        return { text: "Greetings. I am GeoBot, your AI disaster monitoring assistant. How can I assist you today?" };
    }

    // Risk Assessment
    if (q.includes("risk") || q.includes("status") || q.includes("safe")) {
        if (prediction.alertLevel === "CRITICAL") {
            return { text: `⚠️ CRITICAL WARNING. Flood risk is ${prediction.floodRisk}% and Landslide risk is ${prediction.landslideRisk}%. Immediate action required.` };
        }
        if (prediction.alertLevel === "MODERATE") {
            return { text: `Caution advised. System status is yellow. Elevated risk detected in sector 4.` };
        }
        return { text: "All systems nominal. No immediate threats detected." };
    }

    // Specific Sensors
    if (q.includes("rain")) {
        return { text: `Current precipitation intensity is ${data.rainfallFrom.toFixed(1)} mm/h.` };
    }

    if (q.includes("slope") || q.includes("stability")) {
        return { text: `Slope angle is ${data.slopeAngle.toFixed(2)} degrees. Stability is ${(100 - data.slopeAngle * 2).toFixed(1)}%.` };
    }

    if (q.includes("water") || q.includes("level")) {
        return { text: `River water level is at ${data.waterLevel.toFixed(2)} meters.` };
    }

    if (q.includes("quake") || q.includes("vibration") || q.includes("seismic")) {
        return { text: `Seismic vibration is ${data.vibration.toFixed(3)} Hz. Ground is stable.` };
    }

    // Help
    if (q.includes("help") || q.includes("what can you do")) {
        return { text: "I can provide real-time updates on Rainfall, Water Levels, Slope Stability, and Seismic Activity. Just ask!" };
    }

    // Default
    return { text: "I did not understand that command. Try asking about 'current risk', 'rainfall', or 'system status'." };
}
