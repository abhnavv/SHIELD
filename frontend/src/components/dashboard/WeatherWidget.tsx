"use client";

import React, { useEffect, useState } from "react";
import { Cloud, CloudRain, Sun, CloudLightning, Wind, Thermometer, CloudSnow, Loader2 } from "lucide-react";

interface WeatherData {
    temperature: number;
    windspeed: number;
    weathercode: number;
}

export const WeatherWidget = () => {
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Default Location: Munnar, Kerala (High landslide risk area example)
    // Lat: 10.0889, Lon: 77.0595
    const LAT = 10.0889;
    const LON = 77.0595;

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                const res = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current_weather=true`
                );
                const data = await res.json();
                setWeather(data.current_weather);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch weather", err);
                setError(true);
                setLoading(false);
            }
        };

        fetchWeather();

        // Refresh every 15 minutes
        const interval = setInterval(fetchWeather, 15 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const getWeatherIcon = (code: number) => {
        if (code === 0 || code === 1) return <Sun size={18} className="text-yellow-400" />;
        if (code === 2 || code === 3) return <Cloud size={18} className="text-gray-400" />;
        if ([45, 48].includes(code)) return <Wind size={18} className="text-gray-300" />;
        if ([51, 53, 55, 61, 63, 65].includes(code)) return <CloudRain size={18} className="text-blue-400" />;
        if ([71, 73, 75, 77].includes(code)) return <CloudSnow size={18} className="text-white" />;
        if ([95, 96, 99].includes(code)) return <CloudLightning size={18} className="text-purple-400" />;
        return <Cloud size={18} className="text-blue-300" />;
    };

    const getWeatherDescription = (code: number) => {
        if (code === 0) return "Clear Sky";
        if (code < 3) return "Partly Cloudy";
        if (code < 50) return "Foggy";
        if (code < 70) return "Raining";
        if (code < 80) return "Snowing";
        if (code >= 95) return "Thunderstorm";
        return "Overcast";
    }

    if (loading) return (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-500">
            <Loader2 size={12} className="animate-spin" />
            <span>Fecthing Weather...</span>
        </div>
    );

    if (error || !weather) return null;

    return (
        <div className="flex items-center gap-4 bg-black/20 backdrop-blur border border-white/5 rounded-full px-4 py-1.5 hover:bg-black/40 transition-colors">
            {/* Main Status */}
            <div className="flex items-center gap-2 border-r border-white/10 pr-4">
                {getWeatherIcon(weather.weathercode)}
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-white leading-none">{weather.temperature}°C</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider">{getWeatherDescription(weather.weathercode)}</span>
                </div>
            </div>

            {/* Wind */}
            <div className="flex items-center gap-1.5 text-xs text-cyan-200/80">
                <Wind size={14} />
                <span>{weather.windspeed} km/h</span>
            </div>
        </div>
    );
};
