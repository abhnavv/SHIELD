"use client";

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CloudRain, CloudLightning } from 'lucide-react';
import { useSensor } from '@/context/SensorContext';

export default function RainfallPage() {
    const { history, data } = useSensor();

    const chartData = history.map(h => ({
        time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        rainfall: h.rainfallFrom
    }));

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">Precipitation Log</h1>
                <p className="text-gray-400">Real-time rainfall intensity (mm/h)</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/20 rounded-xl">
                            <CloudRain className="text-blue-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Current Intensity</p>
                            <h3 className="text-2xl font-bold text-white">{data?.rainfallFrom?.toFixed(1) || '0.0'} mm</h3>
                        </div>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-indigo-500/20 rounded-xl">
                            <CloudLightning className="text-indigo-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Storm Status</p>
                            <h3 className="text-2xl font-bold text-white">
                                {data && data.rainfallFrom > 5 ? 'Active' : 'Clear'}
                            </h3>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-[400px]">
                <h3 className="text-lg font-semibold text-white mb-6">Precipitation History</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis dataKey="time" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0a0a15', borderColor: '#ffffff20' }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{ fill: '#ffffff05' }}
                        />
                        <Bar
                            dataKey="rainfall"
                            fill="#3b82f6"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
