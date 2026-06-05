"use client";

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Droplets, Waves } from 'lucide-react';
import { useSensor } from '@/context/SensorContext';

export default function MoisturePage() {
    const { history, data } = useSensor();

    const chartData = history.map(h => ({
        time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        moisture: h.soilMoisture
    }));

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">Soil Moisture Saturation</h1>
                <p className="text-gray-400">Volumetric Water Content (VWC %) monitoring</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-cyan-500/20 rounded-xl">
                            <Droplets className="text-cyan-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Current Saturation</p>
                            <h3 className="text-2xl font-bold text-white">{data?.soilMoisture?.toFixed(1) || '0.0'}%</h3>
                        </div>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/20 rounded-xl">
                            <Waves className="text-blue-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Risk Threshold</p>
                            <h3 className="text-2xl font-bold text-white">70%</h3>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-[400px]">
                <h3 className="text-lg font-semibold text-white mb-6">Saturation Trends</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                        <XAxis dataKey="time" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" domain={[0, 100]} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0a0a15', borderColor: '#ffffff20' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="moisture"
                            stroke="#06b6d4"
                            fillOpacity={1}
                            fill="url(#colorMoisture)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
