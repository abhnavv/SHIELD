export interface SensorData {
  timestamp: Date;
  rainfallFrom: number; // mm/h
  waterLevel: number; // meters
  soilMoisture: number; // %
  temperature: number; // °C
  vibration: number; // Hz (Seismic activity)
  slopeAngle: number; // degrees (Shift from baseline)
  battery: number; // %
  signalStrength: number; // dBm
}

export interface PredictionResult {
  floodRisk: number; // 0-100%
  landslideRisk: number; // 0-100%
  alertLevel: 'NOMINAL' | 'MODERATE' | 'CRITICAL';
  message: string;
}
