import React from 'react';
import { Card } from '../ui/Card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface ChartContainerProps {
    title: string;
    data: any[];
    dataKey: string;
    color: string;
    yDomain?: [number, number];
}

export const ChartContainer: React.FC<ChartContainerProps> = ({ title, data, dataKey, color, yDomain }) => {
    return (
        <Card className="h-[300px] flex flex-col">
            <h3 className="text-sm text-gray-400 mb-4 uppercase tracking-widest">{title}</h3>
            <div className="flex-1 w-full h-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis
                            dataKey="timestamp"
                            tick={{ fontSize: 10, fill: '#666' }}
                            tickFormatter={(str) => new Date(str).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            interval={Math.floor(data.length / 5)}
                        />
                        <YAxis domain={yDomain || ['auto', 'auto']} tick={{ fontSize: 10, fill: '#666' }} width={30} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#333', color: '#fff' }}
                            itemStyle={{ color: color }}
                            labelStyle={{ display: 'none' }}
                        />
                        <Area
                            type="monotone"
                            dataKey={dataKey}
                            stroke={color}
                            strokeWidth={2}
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
