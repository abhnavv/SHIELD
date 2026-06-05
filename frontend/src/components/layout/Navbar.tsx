"use client";

import React from 'react';
import { useSensor } from '../../context/SensorContext';
import { useAuth } from '@/context/AuthContext';
import { Wifi, Battery, LogOut, User as UserIcon } from 'lucide-react';
import { WeatherWidget } from '../dashboard/WeatherWidget';

export const Navbar = () => {
    const { data, prediction } = useSensor();
    const { user, logout } = useAuth();

    if (!data) return null;

    const isCritical = prediction?.alertLevel === 'CRITICAL';
    const isWarning = prediction?.alertLevel === 'MODERATE';

    let statusColor = 'bg-green-500';
    let statusText = 'NOMINAL';
    if (isCritical) { statusColor = 'bg-red-500 animate-pulse'; statusText = 'CRITICAL'; }
    else if (isWarning) { statusColor = 'bg-yellow-500'; statusText = 'WARNING'; }

    return (
        <header className="h-16 border-b border-white/5 px-6 flex items-center justify-between bg-[#0a0a15]/50 backdrop-blur-md sticky top-0 z-30">
            {/* Left: Breadcrumbs or Title */}
            <div className="hidden md:block">
                <span className="text-gray-500 text-sm">Monitoring Station / </span>
                <span className="text-white text-sm font-medium ml-1">Live Feed</span>
            </div>

            {/* Weather Widget */}
            <div className="hidden md:block">
                <WeatherWidget />
            </div>

            {/* Right: Status Indicators & User Profile */}
            <div className="flex items-center gap-6">

                {/* System Status Pill */}
                <div className={`px-3 py-1 rounded-full border ${isCritical ? 'border-red-500/30 bg-red-500/10' : 'border-green-500/30 bg-green-500/10'} flex items-center gap-2`}>
                    <div className={`w-2 h-2 rounded-full ${statusColor}`} />
                    <span className={`text-xs font-bold tracking-wider ${isCritical ? 'text-red-400' : 'text-green-400'}`}>
                        {statusText}
                    </span>
                </div>

                {/* Hardware Stats */}
                <div className="hidden lg:flex items-center gap-4 text-gray-400 text-xs font-mono border-l border-white/10 pl-6 border-r pr-6">
                    <div className="flex items-center gap-1.5" title="Signal Strength">
                        <Wifi size={14} className={data.signalStrength > -70 ? 'text-green-400' : 'text-yellow-500'} />
                        <span>{data.signalStrength}dBm</span>
                    </div>
                    <div className="flex items-center gap-1.5" title="Battery Level">
                        <Battery size={14} className={data.battery > 20 ? 'text-green-400' : 'text-red-500'} />
                        <span>{data.battery.toFixed(0)}%</span>
                    </div>
                </div>

                {/* User Profile / Logout */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-right">
                        <div className="hidden sm:block">
                            <p className="text-sm text-white font-medium leading-none">{user?.name || 'User'}</p>
                            <p className="text-xs text-gray-500 uppercase tracking-wider mt-0.5">{user?.role || 'Guest'}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-cyan-900/50 flex items-center justify-center border border-cyan-500/30 text-cyan-400">
                            <UserIcon size={16} />
                        </div>
                    </div>

                    <button
                        onClick={logout}
                        className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-red-400 transition-colors"
                        title="Sign Out"
                    >
                        <LogOut size={20} />
                    </button>
                </div>

            </div>
        </header>
    );
};
