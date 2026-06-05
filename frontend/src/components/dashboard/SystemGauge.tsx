import React from 'react';
import { Card } from '../ui/Card';
import { LucideIcon } from 'lucide-react';

interface SystemGaugeProps {
    title: string;
    value: number;
    max: number;
    unit: string;
    icon: LucideIcon;
    color?: string;
}

export const SystemGauge: React.FC<SystemGaugeProps> = ({ title, value, max, unit, icon: Icon, color = 'text-green-400' }) => {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    return (
        <Card className="p-4 flex flex-col items-center justify-center gap-2 relative overflow-hidden bg-[rgba(255,255,255,0.03)] border-none">
            <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-1 px-4 z-10">
                <Icon size={12} />
                {title}
            </div>

            <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden z-10">
                <div
                    className={`h-full ${color} transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            <div className="flex justify-between w-full text-xs font-mono text-gray-400 mt-1 z-10 px-1">
                <span>{value.toFixed(1)}{unit}</span>
                <span>{percentage.toFixed(0)}%</span>
            </div>
        </Card>
    );
};
