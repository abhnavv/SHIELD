"use client";

import React, { useState } from 'react';
import { Bell, ShieldAlert, Mail, MessageSquare, Volume2, CheckCircle2, History } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AlertsPage() {
    const [config, setConfig] = useState({
        sms: true,
        email: true,
        siren: false
    });

    const alerts = [
        { id: 1, type: 'CRITICAL', message: 'Landslide Probability > 80%', time: '10:42 AM', date: 'Today' },
        { id: 2, type: 'WARNING', message: 'Heavy Rainfall Detected', time: '09:15 AM', date: 'Today' },
        { id: 3, type: 'INFO', message: 'System Maintenance Complete', time: '02:00 AM', date: 'Yesterday' },
    ];

    const toggle = (key: keyof typeof config) => setConfig(p => ({ ...p, [key]: !p[key] }));

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">Alert Protocols</h1>
                <p className="text-gray-400">Configure notifications and review automatic incident logs</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Configuration Panel */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-red-500/20 rounded-lg">
                            <Bell className="text-red-400" size={24} />
                        </div>
                        <h2 className="text-xl font-bold text-white">Notification Channels</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-3">
                                <MessageSquare className="text-gray-400" />
                                <div>
                                    <h4 className="font-semibold text-white">SMS Alerts</h4>
                                    <p className="text-xs text-gray-500">Instant text to emergency contacts</p>
                                </div>
                            </div>
                            <button
                                onClick={() => toggle('sms')}
                                className={`w-12 h-6 rounded-full transition-colors relative ${config.sms ? 'bg-cyan-600' : 'bg-gray-700'}`}
                            >
                                <motion.div
                                    animate={{ x: config.sms ? 24 : 2 }}
                                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                                />
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-3">
                                <Mail className="text-gray-400" />
                                <div>
                                    <h4 className="font-semibold text-white">Email Reports</h4>
                                    <p className="text-xs text-gray-500">Detailed logs for authorities</p>
                                </div>
                            </div>
                            <button
                                onClick={() => toggle('email')}
                                className={`w-12 h-6 rounded-full transition-colors relative ${config.email ? 'bg-cyan-600' : 'bg-gray-700'}`}
                            >
                                <motion.div
                                    animate={{ x: config.email ? 24 : 2 }}
                                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                                />
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-3">
                                <Volume2 className="text-gray-400" />
                                <div>
                                    <h4 className="font-semibold text-white">Community Siren</h4>
                                    <p className="text-xs text-gray-500">Physical alarm activation</p>
                                </div>
                            </div>
                            <button
                                onClick={() => toggle('siren')}
                                className={`w-12 h-6 rounded-full transition-colors relative ${config.siren ? 'bg-red-600' : 'bg-gray-700'}`}
                            >
                                <motion.div
                                    animate={{ x: config.siren ? 24 : 2 }}
                                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                                />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Pre-Plan Status */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-green-500/20 rounded-lg">
                            <ShieldAlert className="text-green-400" size={24} />
                        </div>
                        <h2 className="text-xl font-bold text-white">Disaster Pre-Plan</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-start gap-4 p-4 bg-green-500/5 border border-green-500/20 rounded-xl">
                            <CheckCircle2 className="text-green-500 shrink-0 mt-1" />
                            <div>
                                <h4 className="font-bold text-green-400">Routes Optimized</h4>
                                <p className="text-sm text-gray-400">Evacuation paths A-12 and B-09 are clear. Emergency lights are active.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/5 rounded-xl opacity-50">
                            <CheckCircle2 className="text-gray-500 shrink-0 mt-1" />
                            <div>
                                <h4 className="font-bold text-gray-300">Shelters Prepared</h4>
                                <p className="text-sm text-gray-400">Community centers standby mode. Supplies &gt; 80%.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Logs */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6">
                    <History size={20} className="text-gray-400" />
                    <h3 className="text-lg font-semibold text-white">Incident Log</h3>
                </div>

                <div className="space-y-2">
                    {alerts.map(alert => (
                        <div key={alert.id} className="grid grid-cols-12 gap-4 p-4 hover:bg-white/5 rounded-lg transition-colors border-b border-white/5 last:border-0">
                            <div className="col-span-2 text-sm text-gray-500">{alert.date} <br /> {alert.time}</div>
                            <div className="col-span-8">
                                <div className="flex items-center gap-3">
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${alert.type === 'CRITICAL' ? 'bg-red-500/20 text-red-500' :
                                        alert.type === 'WARNING' ? 'bg-yellow-500/20 text-yellow-500' :
                                            'bg-blue-500/20 text-blue-500'
                                        }`}>
                                        {alert.type}
                                    </span>
                                    <span className="text-gray-200 text-sm">{alert.message}</span>
                                </div>
                            </div>
                            <div className="col-span-2 text-right">
                                <button className="text-xs text-cyan-500 hover:text-cyan-400">Details</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
