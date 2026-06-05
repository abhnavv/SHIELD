"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, PerspectiveCamera } from "@react-three/drei";
import { Terrain } from "./Terrain";
import { SensorNode } from "./SensorNode";
import { useSensor } from "@/context/SensorContext";

export default function Scene() {
    const { data } = useSensor();

    // Determine status based on thresholds (mock logic matching dashboard)
    const getStatus = (val: number, threshold: number) => val > threshold ? "critical" : val > threshold * 0.7 ? "warning" : "nominal";

    return (
        <div className="w-full h-full bg-[#050510] relative rounded-xl overflow-hidden border border-white/10 shadow-2xl">
            <Canvas>
                <PerspectiveCamera makeDefault position={[20, 20, 20]} fov={50} />
                <OrbitControls
                    enablePan={false}
                    maxPolarAngle={Math.PI / 2 - 0.1}
                    autoRotate
                    autoRotateSpeed={0.5}
                />

                {/* Atmosphere */}
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <fog attach="fog" args={['#050510', 10, 80]} />
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 20, 10]} intensity={1.5} color="#4f46e5" castShadow />
                <pointLight position={[-10, 10, -10]} intensity={1} color="#ef4444" />

                <Suspense fallback={null}>
                    <Terrain />

                    {/* Map Dashboard Data to 3D Space - Render only if data available */}
                    {data && (
                        <group position={[0, -2, 0]}> {/* Adjust sensor height relative to new terrain */}

                            {/* Rainfall Sensor - High Up on a peak */}
                            <SensorNode
                                key={`rainfall-${data.rainfallFrom}`}
                                position={[0, 10, 0]}
                                type="rainfall"
                                label="Precipitation"
                                value={`${data.rainfallFrom.toFixed(1)} mm/h`}
                                status={getStatus(data.rainfallFrom, 100)}
                            />

                            {/* Slope Sensor - On a slope */}
                            <SensorNode
                                key={`slope-${data.slopeAngle}`}
                                position={[15, 2, 10]}
                                type="slope"
                                label="Slope Inclinometer"
                                value={`${data.slopeAngle.toFixed(2)}°`}
                                status={getStatus(data.slopeAngle, 5)}
                            />

                            {/* Moisture Sensor - In a valley */}
                            <SensorNode
                                key={`moisture-${data.soilMoisture}`}
                                position={[-10, -2, 5]}
                                type="moisture"
                                label="Soil Moisture"
                                value={`${data.soilMoisture.toFixed(1)}%`}
                                status={getStatus(data.soilMoisture, 80)}
                            />

                            {/* Seismic Sensor - Deep underground concept (but visible) */}
                            <SensorNode
                                key={`vibration-${data.vibration}`}
                                position={[5, 0, -10]}
                                type="vibration"
                                label="Seismic Activity"
                                value={`${data.vibration.toFixed(3)} Hz`}
                                status={getStatus(data.vibration, 2.0)}
                            />
                        </group>
                    )}
                </Suspense>
            </Canvas>

            {/* Overlay UI */}
            <div className="absolute top-4 left-4 pointer-events-none">
                <h2 className="text-xl font-bold text-white bg-black/50 p-2 rounded backdrop-blur">Digital Twin <span className="text-cyan-400 text-xs align-top">LIVE</span></h2>
            </div>

            <div className="absolute bottom-4 right-4 pointer-events-none text-right">
                <div className="text-xs text-gray-500">Camera Feed: ACTIVE</div>
                <div className="text-xs text-gray-500">LIDAR Mapping: ONLINE</div>
            </div>
        </div>
    );
}
