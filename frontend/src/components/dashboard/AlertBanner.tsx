import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Siren } from 'lucide-react';

interface AlertBannerProps {
    level: 'NOMINAL' | 'MODERATE' | 'CRITICAL';
    message: string;
    forecast?: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ level, message, forecast }) => {
    const hasWarning = forecast && forecast !== "Steady";
    if (level === 'NOMINAL' && !hasWarning) return null;

    const isCritical = level === 'CRITICAL' || forecast === "IMMINENT DANGER";
    const levelColor = isCritical ? 'bg-red-500/20 border-red-500 text-red-200' :
        level === 'MODERATE' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-200' :
            'bg-cyan-500/20 border-cyan-500 text-cyan-200';

    return (
        <AnimatePresence>
            <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className={`w-full border-l-4 p-4 mb-6 rounded-r flex items-center gap-4 ${levelColor}`}
            >
                <div className={`p-2 rounded-full ${isCritical ? 'bg-red-500/20 animate-pulse' : 'bg-yellow-500/20'}`}>
                    {isCritical ? <Siren size={24} /> : <AlertTriangle size={24} />}
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-lg tracking-wide uppercase">
                        {isCritical ? 'CRITICAL WARNING' : level === 'NOMINAL' ? 'PROACTIVE ALERT' : 'CAUTION'}
                    </h4>
                    <p className="opacity-90">{message}</p>
                    {hasWarning && (
                        <div className="mt-2 inline-flex items-center gap-2 px-2 py-0.5 rounded bg-white/10 text-xs font-mono">
                            <span className="animate-pulse">●</span> FORECAST: {forecast}
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
};
