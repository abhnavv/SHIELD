import React from 'react';
import { Card } from '../ui/Card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface SingleChartContainerProps {
    title: string;
    data: any[];
    dataKey: string;
    name: string;
    color: string;
}

export const SingleChartContainer: React.FC<SingleChartContainerProps> = ({ title, data, dataKey, name, color }) => {
    const chartData = data.slice(-200);
    return (
        <Card className="h-[300px] flex flex-col bg-[rgba(20,20,35,0.4)] border-gray-800 p-4">
            <h3 className="text-sm text-gray-400 mb-4 uppercase tracking-widest">{title}</h3>
            <div className="flex-1 w-full h-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis
                            dataKey="timestamp"
                            tick={{ fontSize: 10, fill: '#666' }}
                            tickFormatter={(str) => {
                                try {
                                    return new Date(str).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                } catch (e) {
                                    return '';
                                }
                            }}
                            interval="preserveStartEnd"
                            minTickGap={30}
                        />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#666' }} width={35} tickFormatter={(val) => `${val}%`} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0a0a09', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                            itemStyle={{ fontWeight: 'bold' }}
                            labelStyle={{ color: '#888', marginBottom: '8px' }}
                        />
                        <Area
                            type="monotone"
                            dataKey={dataKey}
                            name={name}
                            stroke={color}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill={`url(#gradient-${dataKey})`}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};
