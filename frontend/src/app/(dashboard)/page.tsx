'use client';

import React from 'react';
import { useSensor } from '@/context/SensorContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { RiskCard } from '@/components/dashboard/RiskCard';
import { DualChartContainer } from '@/components/dashboard/DualChartContainer';
import { SingleChartContainer } from '@/components/dashboard/SingleChartContainer';
import { SystemGauge } from '@/components/dashboard/SystemGauge';
import { AlertBanner } from '@/components/dashboard/AlertBanner';
import { CloudRain, Droplets, Waves, Thermometer, Battery, Wifi, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
  const { data, prediction, history, predictionHistory } = useSensor();

  // Show skeleton only if NO data at all (not even cached localStorage)
  if (!data || !prediction) return (
    <div className="flex h-full items-center justify-center text-cyan-500 animate-pulse">
      Connecting to Satellite Feed...
    </div>
  );

  return (
    <div className="space-y-6">

      {/* Top Banner */}
      <AlertBanner
        level={prediction.alertLevel}
        message={prediction.message}
        forecast={prediction.forecast}
      />

      {/* Top Row: AI Risk Assessment prominent cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RiskCard
          title="FLOOD RISK"
          value={prediction.floodRisk}
          statusText={prediction.floodRisk > 70 ? 'CRITICAL' : prediction.floodRisk > 40 ? 'WARNING' : 'SAFE'}
          color={prediction.floodRisk > 50 ? '#ef4444' : '#3b82f6'} // Red or Blue
          shadowColor={prediction.floodRisk > 50 ? 'rgba(239, 68, 68, 0.4)' : 'rgba(59, 130, 246, 0.4)'}
          icon={<Waves size={32} />}
        />
        <RiskCard
          title="LANDSLIDE RISK"
          value={prediction.landslideRisk}
          statusText={prediction.landslideRisk > 70 ? 'CRITICAL' : prediction.landslideRisk > 40 ? 'WARNING' : 'SAFE'}
          color={prediction.landslideRisk > 70 ? '#ef4444' : prediction.landslideRisk > 40 ? '#f59e0b' : '#06b6d4'} // Red, Amber, or Cyan
          shadowColor={prediction.landslideRisk > 70 ? 'rgba(239, 68, 68, 0.4)' : prediction.landslideRisk > 40 ? 'rgba(245, 158, 11, 0.4)' : 'rgba(6, 182, 212, 0.4)'}
          icon={<AlertTriangle size={32} />}
        />
      </div>

      {/* Middle Row: Risk Trends (Separated for clarity) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SingleChartContainer
          title="FLOOD RISK HISTORY"
          data={predictionHistory}
          dataKey="floodRisk"
          name="Flood Prob."
          color="#3b82f6"
        />
        <SingleChartContainer
          title="LANDSLIDE RISK HISTORY"
          data={predictionHistory}
          dataKey="landslideRisk"
          name="Landslide Prob."
          color="#f59e0b"
        />
      </div>

      {/* Bottom Row: Raw Sensor Data and System Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">

        {/* Sensor KPIs spanning most of the row */}
        <div className="lg:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="RAINFALL"
            value={data.rainfallFrom.toFixed(1)}
            unit="mm"
            icon={CloudRain}
            color={data.rainfallFrom > 50 ? 'text-amber-500' : 'text-cyan-400'}
          />
          <StatCard
            title="WATER LEVEL"
            value={data.waterLevel}
            unit="m"
            icon={Waves}
            color={data.waterLevel > 10 ? 'text-red-500' : 'text-blue-500'}
          />
          <StatCard
            title="SOIL MOISTURE"
            value={data.soilMoisture.toFixed(1)}
            unit="%"
            icon={Droplets}
            color="text-emerald-400"
          />
          <StatCard
            title="AMBIENT TEMP"
            value={data.temperature.toFixed(1)}
            unit="°C"
            icon={Thermometer}
            color="text-purple-400"
          />
        </div>

        {/* System Health spanning the rest */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          <SystemGauge
            title="BATTERY"
            value={data.battery}
            max={100}
            unit="%"
            icon={Battery}
            color={data.battery < 20 ? 'bg-red-500' : 'bg-green-500'}
          />
          <SystemGauge
            title="SIGNAL"
            value={data.signalStrength + 100} // Convert -100..0 to 0..100 for gauge visually
            max={100}
            unit="dBm"
            icon={Wifi}
            color={data.signalStrength < -80 ? 'bg-red-500' : 'bg-cyan-500'}
          />
        </div>

      </div>

    </div>
  );
}
