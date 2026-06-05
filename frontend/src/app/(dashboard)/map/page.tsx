"use client";

import React from 'react';
import Scene from '@/components/map/Scene';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Maximize2 } from 'lucide-react';

export default function MapPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading || !user) return null;

    return (
        <div className="flex flex-col h-[calc(100vh-6rem)]">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Geospatial Digital Twin</h1>
                    <p className="text-gray-400">Real-time 3D visualization of sensor network</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-cyan-400 transition-colors border border-cyan-500/20">
                    <Maximize2 size={16} />
                    <span>Fullscreen Projection</span>
                </button>
            </div>

            <div className="flex-1 bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
                <Scene />
            </div>
        </div>
    );
}
