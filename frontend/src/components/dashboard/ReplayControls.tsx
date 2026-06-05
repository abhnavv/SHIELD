"use client";

import React, { useState, useEffect } from 'react';
import { Play, Pause, FastForward, Rewind, History, Radio } from 'lucide-react';
import { useSensor } from '@/context/SensorContext';

export const ReplayControls = () => {
    const { isReplay, toggleReplay, replayIndex, seekReplay, history } = useSensor();
    const [isPlaying, setIsPlaying] = useState(false);

    // Auto-play logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isReplay && isPlaying) {
            interval = setInterval(() => {
                if (replayIndex < history.length - 1) {
                    seekReplay(replayIndex + 1);
                } else {
                    setIsPlaying(false); // Stop at end
                }
            }, 200); // Speed of playback
        }
        return () => clearInterval(interval);
    }, [isReplay, isPlaying, replayIndex, history.length, seekReplay]);

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value);
        seekReplay(val);
        setIsPlaying(false); // Pause on manual scrub
    };

    const formatTime = (dateInput: Date | string) => {
        const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
        // Check if date is valid
        if (isNaN(date.getTime())) return "N/A";
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4">

            {/* Main Control Bar */}
            <div className={`
                flex items-center gap-4 px-6 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-300
                ${isReplay
                    ? 'bg-amber-950/80 border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.2)]'
                    : 'bg-[#0a0a16]/80 border-white/10'
                }
            `}>

                {/* Toggle Button */}
                <button
                    onClick={() => {
                        toggleReplay();
                        setIsPlaying(false);
                    }}
                    className={`
                        flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                        ${isReplay ? 'bg-amber-500 text-black' : 'bg-white/10 text-gray-400 hover:text-white'}
                    `}
                >
                    {isReplay ? <History size={14} /> : <Radio size={14} />}
                    {isReplay ? "Replay Mode" : "Live Feed"}
                </button>

                {/* Playback Controls (Only visible in Replay) */}
                {isReplay && (
                    <>
                        <div className="h-8 w-px bg-white/10 mx-2" />

                        <button onClick={() => setIsPlaying(!isPlaying)} className="p-2 hover:bg-white/10 rounded-full text-amber-400">
                            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                        </button>

                        <div className="flex flex-col w-64 gap-1">
                            <input
                                type="range"
                                min="0"
                                max={history.length - 1}
                                value={replayIndex}
                                onChange={handleSliderChange}
                                className="w-full accent-amber-500 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-[10px] text-amber-200/60 font-mono">
                                <span>{formatTime(history[0].timestamp)}</span>
                                <span className={isPlaying ? 'text-white' : ''}>{formatTime(history[replayIndex].timestamp)}</span>
                                <span>{formatTime(history[history.length - 1].timestamp)}</span>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
