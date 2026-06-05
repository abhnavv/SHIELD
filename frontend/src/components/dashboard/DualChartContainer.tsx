import React from 'react';
import { Card } from '../ui/Card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface DualChartContainerProps {
    title: string;
    data: any[];
    dataKey1: string;
    dataKey2: string;
    name1: string;
    name2: string;
    color1: string;
    color2: string;
}

export const DualChartContainer: React.FC<DualChartContainerProps> = ({ title, data, dataKey1, dataKey2, name1, name2, color1, color2 }) => {
    const chartData = data.slice(-200);
    return (
        <Card className="h-[350px] flex flex-col bg-[rgba(20,20,35,0.4)] border-gray-800">
            <h3 className="text-sm text-gray-400 mb-4 uppercase tracking-widest">{title}</h3>
            <div className="flex-1 w-full h-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id={`gradient-${dataKey1}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color1} stopOpacity={0.4} />
                                <stop offset="95%" stopColor={color1} stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id={`gradient-${dataKey2}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color2} stopOpacity={0.4} />
                                <stop offset="95%" stopColor={color2} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis
                            dataKey="timestamp"
                            tick={{ fontSize: 10, fill: '#666' }}
                            tickFormatter={(str) => new Date(str).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            interval={Math.floor(data.length / 5)}
                        />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#666' }} width={35} tickFormatter={(val) => `${val}%`} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0a0a09', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                            itemStyle={{ fontWeight: 'bold' }}
                            labelStyle={{ color: '#888', marginBottom: '8px' }}
                        />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#aaa' }} />
                        <Area
                            type="monotone"
                            dataKey={dataKey1}
                            name={name1}
                            stroke={color1}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill={`url(#gradient-${dataKey1})`}
                            isAnimationActive={false}
                        />
                        <Area
                            type="monotone"
                            dataKey={dataKey2}
                            name={name2}
                            stroke={color2}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill={`url(#gradient-${dataKey2})`}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};
