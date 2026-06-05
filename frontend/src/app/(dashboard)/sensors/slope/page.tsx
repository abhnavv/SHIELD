"use client";

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Mountain, TrendingUp } from 'lucide-react';
import { useSensor } from '@/context/SensorContext';

export default function SlopePage() {
    const { history, data } = useSensor();

    const chartData = history.map(h => ({
        time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        angle: h.slopeAngle
    }));

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">Slope Stability Monitor</h1>
                <p className="text-gray-400">Inclinometer readings and angle deviation (Degrees)</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/20 rounded-xl">
                            <Mountain className="text-blue-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Current Angle</p>
                            <h3 className="text-2xl font-bold text-white">{data?.slopeAngle?.toFixed(2) || '0.00'}°</h3>
                        </div>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-green-500/20 rounded-xl">
                            <TrendingUp className="text-green-400" size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Threshold</p>
                            <h3 className="text-2xl font-bold text-white">35.0°</h3>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-[400px]">
                <h3 className="text-lg font-semibold text-white mb-6">Angle Deviation over Time</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                        <XAxis dataKey="time" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" domain={[0, 45]} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0a0a15', borderColor: '#ffffff20' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="angle"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 8 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
