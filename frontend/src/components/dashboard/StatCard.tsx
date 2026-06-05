import React from 'react';
import { Card } from '../ui/Card';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    unit: string;
    icon: LucideIcon;
    color?: string;
    trend?: 'up' | 'down' | 'neutral';
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, unit, icon: Icon, color = 'text-[var(--primary)]', trend }) => {
    return (
        <Card className="relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Icon size={64} className={color} />
            </div>
            <div className="flex flex-col z-10 relative">
                <div className="flex items-center gap-2 mb-2 text-sm text-gray-400">
                    <Icon size={16} />
                    <span>{title}</span>
                </div>
                <div className="flex items-end gap-2">
                    <span className={`text-4xl font-bold ${color} drop-shadow-[0_0_10px_rgba(0,243,255,0.3)]`}>
                        {value}
                    </span>
                    <span className="text-gray-500 mb-1 font-mono">{unit}</span>
                </div>
            </div>
        </Card>
    );
};
