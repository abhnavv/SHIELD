"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, Activity, Mountain, Droplets, CloudRain, Bell, Menu, X, Settings, Users, ChartBar, Globe } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const menuItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, roles: ['user', 'admin'] },
    { name: 'Vibration', href: '/sensors/seismic', icon: Activity, roles: ['user', 'admin'] },
    { name: 'Slope Monitor', href: '/sensors/slope', icon: Mountain, roles: ['user', 'admin'] },
    { name: 'Soil Moisture', href: '/sensors/moisture', icon: Droplets, roles: ['user', 'admin'] },
    { name: 'Rainfall', href: '/sensors/rainfall', icon: CloudRain, roles: ['user', 'admin'] },
    { name: '3D Digital Twin', href: '/map', icon: Globe, roles: ['user', 'admin'] },
    { name: 'Alerts & Plans', href: '/alerts', icon: Bell, roles: ['user', 'admin'] },
];

const adminItems = [
    { name: 'User Management', href: '/admin/users', icon: Users, roles: ['admin'] },
    { name: 'Data Analysis', href: '/admin/analysis', icon: ChartBar, roles: ['admin'] },
];

export const Sidebar = () => {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(true);
    const { user } = useAuth();

    // Combine items based on role
    const displayedItems = [
        ...menuItems,
        ...(user?.role === 'admin' ? adminItems : [])
    ];

    return (
        <>
            {/* Mobile Toggle */}
            <button
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-gray-900 rounded-md text-white border border-gray-800"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Sidebar */}
            <motion.aside
                initial={{ x: -280 }}
                animate={{ x: isOpen ? 0 : -280 }}
                className={`fixed lg:static top-0 left-0 z-40 h-screen w-64 bg-[#0a0a15] border-r border-white/5 flex flex-col transition-transform duration-300`}
            >
                {/* Logo Area */}
                <div className="p-6 border-b border-white/5">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 tracking-tighter">
                        SHIELD
                    </h1>
                    <p className="text-[10px] text-gray-500 mt-1 leading-tight">Systematic Hazard Identification for Early Landslide Detection</p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {displayedItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                            >
                                <Icon size={20} />
                                <span className="text-sm font-medium">{item.name}</span>
                                {isActive && <motion.div layoutId="active-pill" className="w-1 h-1 bg-cyan-400 rounded-full ml-auto" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-white/5">
                    <Link href="/settings" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white transition-colors">
                        <Settings size={20} />
                        <span className="text-sm">System Config</span>
                    </Link>
                </div>
            </motion.aside>
        </>
    );
};
