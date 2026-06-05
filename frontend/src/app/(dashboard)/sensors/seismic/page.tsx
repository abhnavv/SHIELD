"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import { Activity, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { useSensor } from '@/context/SensorContext';

// Dynamic import for Recharts to prevent hydration issues and potential Turbopack panics
const Chart = dynamic(() => import('recharts').then(mod => ({
    default: ({ data }: { data: any[] }) => (
        <mod.ResponsiveContainer width="100%" height="85%">
            <mod.LineChart data={data}>
                <mod.CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <mod.XAxis dataKey="time" stroke="#6b7280" fontSize={12} />
                <mod.YAxis stroke="#6b7280" fontSize={12} />
                <mod.Tooltip
                    contentStyle={{ backgroundColor: '#0a0a15', borderColor: '#ffffff20' }}
                    itemStyle={{ color: '#fff' }}
                />
                <mod.Line
                    type="monotone"
                    dataKey="vibration"
                    stroke="#a855f7"
                    strokeWidth={2}
                    dot={false}
                    activeDot={false}
                    isAnimationActive={false}
                />
            </mod.LineChart>
        </mod.ResponsiveContainer>
    )
})), { ssr: false });

export default function SeismicPage() {
    const { history, data, prediction } = useSensor();

    // Show loading state if no data is available yet
    if (!data) {
        return (
            <div className="flex h-full items-center justify-center text-purple-400 animate-pulse">
                Connecting to Seismic Sensors...
            </div>
        );
    }

    // Limit chart to last 200 points to keep rendering fast
    const chartData = history.slice(-200).map(h => ({
        time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        vibration: h.vibration
    }));

    // Compute stats from history
    const vibrationValues = history.map(h => h.vibration).filter(v => v != null);
    const peakVibration = vibrationValues.length > 0 ? Math.max(...vibrationValues) : 0;
    const avgVibration = vibrationValues.length > 0
        ? vibrationValues.reduce((a, b) => a + b, 0) / vibrationValues.length
        : 0;
    const minVibration = vibrationValues.length > 0 ? Math.min(...vibrationValues) : 0;

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">Seismic Vibration Analysis</h1>
                <p className="text-gray-400">Real-time ground frequency monitoring (Hz)</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Current Frequency Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-purple-500/20 rounded-xl">
                            <Activity className="text-purple-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Current Frequency</p>
                            <h3 className="text-2xl font-bold text-white">{data.vibration?.toFixed(3) ?? '0.000'} Hz</h3>
                        </div>
                    </div>
                </div>

                {/* Peak Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-yellow-500/20 rounded-xl">
                            <TrendingUp className="text-yellow-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Peak (Session)</p>
                            <h3 className="text-2xl font-bold text-white">{peakVibration.toFixed(3)} Hz</h3>
                        </div>
                    </div>
                </div>

                {/* Average Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-cyan-500/20 rounded-xl">
                            <Activity className="text-cyan-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Average</p>
                            <h3 className="text-2xl font-bold text-white">{avgVibration.toFixed(3)} Hz</h3>
                        </div>
                    </div>
                </div>

                {/* Min Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-500/20 rounded-xl">
                            <TrendingDown className="text-emerald-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Minimum</p>
                            <h3 className="text-2xl font-bold text-white">{minVibration.toFixed(3)} Hz</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Alert Status */}
            {prediction && prediction.alertLevel !== 'NOMINAL' && (
                <div className={`rounded-2xl p-4 border flex items-center gap-3 ${
                    prediction.alertLevel === 'CRITICAL'
                        ? 'bg-red-500/10 border-red-500/30 text-red-400'
                        : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                }`}>
                    <AlertTriangle size={20} />
                    <span className="text-sm font-medium">{prediction.message}</span>
                </div>
            )}

            {/* Main Chart */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-[400px]">
                <h3 className="text-lg font-semibold text-white mb-6">Real-time Waveform</h3>
                {chartData.length > 0 ? (
                    <Chart data={chartData} />
                ) : (
                    <div className="flex h-full items-center justify-center text-gray-500 animate-pulse">
                        Waiting for sensor data...
                    </div>
                )}
            </div>
        </div>
    );
}
