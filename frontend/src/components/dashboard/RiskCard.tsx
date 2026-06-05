import React from 'react';
import { Card } from '../ui/Card';

interface RiskCardProps {
    title: string;
    value: number; // 0-100
    statusText: string;
    color: string;
    shadowColor: string;
    icon?: React.ReactNode;
}

export const RiskCard: React.FC<RiskCardProps> = ({ title, value, statusText, color, shadowColor, icon }) => {
    const radius = 35;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (value / 100) * circumference;

    return (
        <Card
            className="flex flex-col p-6 bg-[rgba(20,20,35,0.6)] border border-opacity-30 relative overflow-hidden transition-all duration-300"
            style={{
                borderColor: color,
                boxShadow: `0 0 20px ${shadowColor}`
            }}
        >
            <div className="flex justify-between items-start mb-6">
                <h2 className="text-xl font-bold tracking-wider text-white flex items-center gap-2">
                    {title}
                </h2>
                {icon && <div style={{ color }}>{icon}</div>}
            </div>

            <div className="flex justify-between items-end">
                <div className="flex flex-col">
                    <span
                        className="text-4xl md:text-5xl font-black mb-2"
                        style={{ color, textShadow: `0 0 15px ${shadowColor}` }}
                    >
                        {statusText}: {value}%
                    </span>
                    <div className="flex items-center gap-2 mt-4">
                        <span
                            className="px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider bg-opacity-20"
                            style={{ backgroundColor: color, color: color, border: `1px solid ${color}` }}
                        >
                            {value > 70 ? 'HIGH ALERT' : value > 40 ? 'WARNING' : 'LOW RISK'}
                        </span>
                        <span className="text-sm text-gray-400">Current Probabilities</span>
                    </div>
                </div>

                <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center hidden sm:flex">
                    {/* Background Circle */}
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="48"
                            cy="48"
                            r={radius}
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-gray-800"
                        />
                        {/* Progress Circle */}
                        <circle
                            cx="48"
                            cy="48"
                            r={radius}
                            stroke={color}
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                            style={{ filter: `drop-shadow(0 0 8px ${shadowColor})` }}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-bold text-white">{value}%</span>
                    </div>
                </div>
            </div>
        </Card>
    );
};
