"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Siren } from "lucide-react";

import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { SensorProvider, useSensor } from "@/context/SensorContext";
import { useAuth } from "@/context/AuthContext";
import { GeoBot } from "@/components/ai/GeoBot";
import { ReplayControls } from "@/components/dashboard/ReplayControls";

function DashboardContent({ children }: { children: React.ReactNode }) {
    const { prediction } = useSensor();
    const [sirenEnabled, setSirenEnabled] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const isCritical = prediction?.alertLevel === 'CRITICAL';

    useEffect(() => {
        console.log("DashboardContent mounted / re-rendered. Path:", window.location.pathname);
    }, [children]);

    // Siren Audio Logic
    useEffect(() => {
        if (isCritical && sirenEnabled) {
            if (!audioRef.current) {
                audioRef.current = new Audio("https://actions.google.com/sounds/v1/alarms/emergency_siren.ogg");
                audioRef.current.loop = true;
            }
            audioRef.current.play().catch(e => console.log("Audio play blocked (requires user interaction):", e));
        } else {
            if (audioRef.current) {
                audioRef.current.pause();
            }
        }
        return () => audioRef.current?.pause();
    }, [isCritical, sirenEnabled]);

    return (
        <div className={`flex h-screen w-full overflow-hidden transition-all duration-500 ${isCritical ? 'critical-mode ring-8 ring-inset ring-red-500/20' : ''}`}>
            {/* Global Hazard FX */}
            {isCritical && <div className="danger-pulse" />}

            <Sidebar />
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <Navbar />
                <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                    {children}
                </main>

                {/* Floating Widgets */}
                <ReplayControls />
                <GeoBot />

                {/* Siren Toggle Interface */}
                {isCritical && (
                    <button
                        onClick={() => setSirenEnabled(!sirenEnabled)}
                        className={`fixed top-24 right-6 z-50 p-4 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.5)] transition-all ${sirenEnabled ? 'bg-red-500 text-white animate-bounce ring-4 ring-red-500/50' : 'bg-gray-900 border border-red-500/50 text-red-500 hover:bg-red-500/10'}`}
                        title={sirenEnabled ? "Silence Alarm" : "Sound Alarm"}
                    >
                        <Siren size={24} />
                    </button>
                )}
            </div>
        </div>
    );
}

export default function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login"); // Redirect if not logged in
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center bg-[#050510] text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <SensorProvider>
            <DashboardContent>
                {children}
            </DashboardContent>
        </SensorProvider>
    );
}
