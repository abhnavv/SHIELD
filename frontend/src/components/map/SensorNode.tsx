"use client";

import React, { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, Vector3 } from "three";
import { Html } from "@react-three/drei";

interface SensorNodeProps {
    position: [number, number, number];
    type: string;
    value: string | number;
    status: "nominal" | "warning" | "critical";
    label: string;
}

export function SensorNode({ position, type, value, status, label }: SensorNodeProps) {
    const meshRef = useRef<Mesh>(null);
    const [hovered, setHovered] = useState(false);

    // Pulse animation for critical status
    useFrame((state) => {
        if (meshRef.current) {
            if (status === "critical") {
                const scale = 1 + Math.sin(state.clock.elapsedTime * 5) * 0.2;
                meshRef.current.scale.set(scale, scale, scale);
            }
            meshRef.current.rotation.y += 0.01;
        }
    });

    const getColor = () => {
        if (status === "critical") return "#ef4444";
        if (status === "warning") return "#f59e0b";
        return "#3b82f6"; // Nominal blue
    };

    return (
        <group position={new Vector3(...position)}>
            <mesh
                ref={meshRef}
                onPointerOver={() => setHovered(true)}
                onPointerOut={() => setHovered(false)}
            >
                <octahedronGeometry args={[0.5, 0]} />
                <meshStandardMaterial
                    color={getColor()}
                    emissive={getColor()}
                    emissiveIntensity={hovered ? 2 : 1}
                    wireframe={!hovered}
                />
            </mesh>

            {/* Floating Label */}
            <Html distanceFactor={15}>
                <div className={`
            px-3 py-2 rounded-lg backdrop-blur-md border 
            tranform -translate-x-1/2 -translate-y-[150%]
            transition-all duration-300 w-max
            ${hovered || status === 'critical' ? 'opacity-100 scale-100' : 'opacity-60 scale-90'}
            ${status === 'critical'
                        ? 'bg-red-900/80 border-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                        : 'bg-slate-900/80 border-cyan-500/30 text-cyan-200'}
        `}>
                    <div className="text-xs font-bold uppercase tracking-wider">{label}</div>
                    <div className="text-sm font-mono">{value}</div>
                </div>
            </Html>

            {/* Connection Line to ground */}
            <mesh position={[0, -position[1] / 2 - 1, 0]}>
                <cylinderGeometry args={[0.02, 0.02, position[1] + 2]} />
                <meshBasicMaterial color={getColor()} opacity={0.3} transparent />
            </mesh>
        </group>
    );
}
