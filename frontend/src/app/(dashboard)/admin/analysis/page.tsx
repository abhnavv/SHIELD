"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, getDocs, QueryDocumentSnapshot, DocumentData } from "firebase/firestore";
import { motion } from "framer-motion";
import { Users, Shield, ShieldAlert, Mail, Activity, AlertCircle, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend } from 'recharts';

interface SensorHistory {
    timestamp: string;
    vibration: number;
    slopeAngle: number;
    soilMoisture: number;
    waterLevel: number;
    landslideRisk: number;
    alertLevel: string;
}

export default function AdminAnalysisPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [history, setHistory] = useState<SensorHistory[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!loading) {
            if (!user || user.role !== "admin") {
                router.push("/");
                return;
            }

            const fetchHistory = async () => {
                try {
                    const res = await fetch('http://localhost:8000/history');
                    if (!res.ok) throw new Error('Failed to fetch sensor history');
                    const json = await res.json();
                    
                    // The API returns { history: [ { data: {...}, prediction: {...} }, ... ] }
                    // Flatten it for the analysis page
                    const flattenedHistory = (json.history || []).map((item: any) => ({
                        ...item.data,
                        landslideRisk: item.prediction.landslideRisk,
                        floodRisk: item.prediction.floodRisk,
                        alertLevel: item.prediction.alertLevel
                    }));
                    
                    setHistory(flattenedHistory);
                } catch (error) {
                    console.error("Error fetching sensor history:", error);
                } finally {
                    setIsLoading(false);
                }
            };

            fetchHistory();
        }
    }, [user, loading, router]);

    if (loading || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    if (!user || user.role !== "admin") return null;

    // Calculate some metrics
    const maxRisk = Math.max(...history.map(h => h.landslideRisk), 0);
    const avgVibration = history.length > 0
        ? history.reduce((acc, h) => acc + h.vibration, 0) / history.length
        : 0;
    const criticalEvents = history.filter(h => h.alertLevel === 'CRITICAL').length;

    // Chart Data Preparation
    const chartData = history.slice(-50).map(h => ({
        time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        risk: h.landslideRisk,
        vibration: h.vibration
    }));

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Advanced Data Analysis</h1>
                    <p className="text-gray-400">Deep dive into historical sensor patterns and anomaly detection</p>
                </div>
            </div>
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0a0a16] border border-white/5 p-6 rounded-xl relative overflow-hidden group hover:border-red-500/30 transition-colors">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <AlertCircle className="w-12 h-12 text-red-500" />
                    </div>
                    <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">Peak Hazard Level</div>
                    <div className="text-4xl font-black text-red-400 mt-1 drop-shadow-[0_0_10px_rgba(248,113,113,0.3)]">{maxRisk.toFixed(1)}%</div>
                    <div className="text-[10px] text-gray-500 mt-2 font-medium">MAXIMUM LANDSLIDE RISK DETECTED (6H)</div>
                </div>
                <div className="bg-[#0a0a16] border border-white/5 p-6 rounded-xl relative overflow-hidden group hover:border-cyan-500/30 transition-colors">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Activity className="w-12 h-12 text-cyan-500" />
                    </div>
                    <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">Mean Vibration</div>
                    <div className="text-4xl font-black text-cyan-400 mt-1 drop-shadow-[0_0_10px_rgba(34,211,238,0.3)]">{avgVibration.toFixed(2)} Hz</div>
                    <div className="text-[10px] text-gray-500 mt-2 font-medium">SYSTEM-WIDE AVG STRUCTURAL STABILITY</div>
                </div>
                <div className="bg-[#0a0a16] border border-white/5 p-6 rounded-xl relative overflow-hidden group hover:border-purple-500/30 transition-colors">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ShieldAlert className="w-12 h-12 text-purple-500" />
                    </div>
                    <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">Critical Anomalies</div>
                    <div className="text-4xl font-black text-purple-400 mt-1 drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]">{criticalEvents}</div>
                    <div className="text-[10px] text-gray-500 mt-2 font-medium">INSTANCES REQUIRING NEURAL RESPONSE</div>
                </div>
            </div>

            {/* Visual Trend Analysis */}
            <div className="bg-[#0a0a16] border border-white/10 rounded-2xl p-6 h-[400px] backdrop-blur-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full -mr-32 -mt-32 transition-colors group-hover:bg-cyan-500/10" />

                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-cyan-500/10 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-cyan-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white tracking-tight">Predictive Trend Analysis</h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
                            <span>Risk %</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                            <span>Vibration Hz</span>
                        </div>
                    </div>
                </div>

                <ResponsiveContainer width="100%" height="80%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorVib" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis
                            dataKey="time"
                            stroke="#4b5563"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={30}
                        />
                        <YAxis
                            stroke="#4b5563"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0a0a16',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                fontSize: '12px'
                            }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="risk"
                            stroke="#06b6d4"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorRisk)"
                            animationDuration={2000}
                        />
                        <Area
                            type="monotone"
                            dataKey="vibration"
                            stroke="#a855f7"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorVib)"
                            animationDuration={2500}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="bg-[#0a0a16] border border-white/10 rounded-xl overflow-hidden backdrop-blur-xl">
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <h3 className="font-semibold text-white">Historical Data Log (Last 6 Hours)</h3>
                    <span className="text-xs text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">PROCESSED BY NEURAL CORE</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/5 border-b border-white/10">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-300">Timestamp</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-300">Vibration</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-300">Moisture</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-300">Risk Level</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-300">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {history.slice(-20).reverse().map((h, i) => (
                                <motion.tr
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="hover:bg-white/5 transition-colors"
                                >
                                    <td className="px-6 py-4 text-sm text-gray-400">
                                        {new Date(h.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-white">
                                        {h.vibration.toFixed(2)} Hz
                                    </td>
                                    <td className="px-6 py-4 text-sm text-white">
                                        {h.soilMoisture.toFixed(1)}%
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${h.landslideRisk > 80 ? 'bg-red-500' : h.landslideRisk > 50 ? 'bg-yellow-500' : 'bg-green-500'}`}
                                                style={{ width: `${h.landslideRisk}%` }}
                                            />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase ${h.alertLevel === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                            h.alertLevel === 'MODERATE' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                                                'bg-green-500/10 text-green-400 border border-green-500/20'
                                            }`}>
                                            {h.alertLevel}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div >
    );
}
