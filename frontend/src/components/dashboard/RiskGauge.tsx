import React from 'react';
import { Card } from '../ui/Card';

interface RiskGaugeProps {
    title: string;
    value: number; // 0-100
    color: string;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ title, value, color }) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (value / 100) * circumference;

    return (
        <Card className="flex flex-col items-center justify-center p-6 bg-[rgba(20,20,35,0.4)]">
            <h3 className="text-gray-400 text-sm mb-4 uppercase tracking-widest">{title}</h3>
            <div className="relative w-32 h-32 flex items-center justify-center">
                {/* Background Circle */}
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx="64"
                        cy="64"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-gray-800"
                    />
                    {/* Progress Circle */}
                    <circle
                        cx="64"
                        cy="64"
                        r={radius}
                        stroke={color}
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-white">{value}%</span>
                    <span className="text-xs text-gray-500">RISK</span>
                </div>
            </div>
        </Card>
    );
};
