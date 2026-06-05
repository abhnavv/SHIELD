import { SensorData, PredictionResult } from './types';

// Simulation Constants
const BASE_WATER_LEVEL = 2.5; // meters
const RAINFALL_PROBABILITY = 0.3; // 30% chance of rain start

export class EnvironmentalSimulator {
    private lastData: SensorData;

    constructor() {
        this.lastData = {
            timestamp: new Date(),
            rainfallFrom: 0,
            waterLevel: BASE_WATER_LEVEL,
            soilMoisture: 45,
            temperature: 24,
            vibration: 0.2,
            slopeAngle: 0,
            battery: 98,
            signalStrength: -45,
        };
    }

    public nextTick(): { sensor: SensorData; prediction: PredictionResult } {
        const now = new Date();

        // 1. Simulate Rainfall (Bursty nature)
        let newRainfall = this.lastData.rainfallFrom;
        if (Math.random() < 0.1) {
            // Change weather state
            newRainfall = Math.random() < RAINFALL_PROBABILITY ? Math.random() * 50 : 0;
        } else {
            // Fluctuatue slightly
            newRainfall += (Math.random() - 0.5) * 2;
        }
        newRainfall = Math.max(0, Math.min(120, newRainfall));

        // 2. Simulate Soil Moisture (dependent on rainfall)
        let newSoil = this.lastData.soilMoisture;
        if (newRainfall > 0) {
            newSoil += newRainfall * 0.1; // Rain soaks in
        } else {
            newSoil -= 0.05; // Dries out
        }
        newSoil = Math.max(10, Math.min(100, newSoil));

        // 3. Simulate Water Level (dependent on rainfall and saturation)
        let newWater = this.lastData.waterLevel;
        const runoff = newSoil > 80 ? (newSoil - 80) * 0.05 : 0; // Runoff happens when soil is saturated
        newWater += (newRainfall * 0.02) + runoff - 0.01; // Rain + Runoff - Draining
        newWater = Math.max(1, Math.min(15, newWater));

        // 4. Vibration & Slope (Correlated with landslide risk)
        let newVibration = 0.2 + (Math.random() * 0.1); // Baseline noise
        let newSlope = this.lastData.slopeAngle;

        if (newSoil > 85) {
            // High risk conditions increase vibration spikes
            if (Math.random() < 0.2) newVibration += Math.random() * 5;

            // Slope might shift slightly if very unstable
            if (newVibration > 3 && Math.random() < 0.1) {
                newSlope += 0.5;
            }
        }

        // System Health
        const newBattery = Math.max(0, this.lastData.battery - 0.001); // Slow drain
        const newSignal = -45 + (Math.random() * 10 - 5);

        this.lastData = {
            timestamp: now,
            rainfallFrom: parseFloat(newRainfall.toFixed(1)),
            waterLevel: parseFloat(newWater.toFixed(2)),
            soilMoisture: parseFloat(newSoil.toFixed(1)),
            temperature: 24 + (Math.sin(now.getTime() / 10000) * 5),
            vibration: parseFloat(newVibration.toFixed(2)),
            slopeAngle: parseFloat(newSlope.toFixed(2)),
            battery: parseFloat(newBattery.toFixed(1)),
            signalStrength: parseFloat(newSignal.toFixed(0)),
        };

        return {
            sensor: this.lastData,
            prediction: this.calculateRisk(this.lastData),
        };
    }

    private calculateRisk(data: SensorData): PredictionResult {
        // Heuristic AI Model Definitions

        // Flood Risk: Driven by Water Level & Heavy Rain
        let floodRisk = ((data.waterLevel - 2) / 8) * 100;
        if (data.rainfallFrom > 40) floodRisk += 20;
        floodRisk = Math.max(0, Math.min(100, floodRisk));

        // Landslide Risk: Driven by Soil Saturation & Accumulated Water
        let landslideRisk = 0;
        if (data.soilMoisture > 60) {
            landslideRisk = ((data.soilMoisture - 60) / 40) * 80;
        }
        // High intense rain increases immediate slide risk
        if (data.rainfallFrom > 80) landslideRisk += 15;
        if (data.vibration > 1.0) landslideRisk += 40; // Seismic activity is a huge indicator
        if (data.slopeAngle > 2) landslideRisk = 100; // It's moving!

        landslideRisk = Math.max(0, Math.min(100, landslideRisk));

        // Determine Alert
        const maxRisk = Math.max(floodRisk, landslideRisk);
        let level: PredictionResult['alertLevel'] = 'NOMINAL';
        let message = 'Conditions Nominal';

        if (data.slopeAngle > 2) {
            level = 'CRITICAL';
            message = 'LANDSLIDE DECTECTED - SLOPE UNSTABLE';
        } else if (maxRisk > 80) {
            level = 'CRITICAL';
            message = floodRisk > landslideRisk ? 'CRITICAL FLOOD WARNING' : 'LANDSLIDE IMMINENT';
        } else if (maxRisk > 50) {
            level = 'MODERATE';
            message = 'High Water/Saturation Warning';
        }

        return {
            floodRisk: parseFloat(floodRisk.toFixed(1)),
            landslideRisk: parseFloat(landslideRisk.toFixed(1)),
            alertLevel: level,
            message,
        };
    }
}
