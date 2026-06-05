"use client";

import React, { useMemo, useRef } from "react";
import { Mesh, PlaneGeometry, DoubleSide } from "three";

export function Terrain() {
    const meshRef = useRef<Mesh>(null);

    // Generate procedural terrain data
    const { geometry } = useMemo(() => {
        const geo = new PlaneGeometry(100, 100, 64, 64);
        const pos = geo.attributes.position;
        const pa = pos.array;

        for (let i = 0; i < pa.length; i += 3) {
            const x = pa[i];
            const y = pa[i + 1];

            // Simple Perlin-ish noise calculation using Math.sin/cos for demo
            // In a real app we'd use 'simplex-noise'
            const z =
                Math.sin(x / 10) * Math.cos(y / 10) * 2 +
                Math.sin(x / 25 + y / 25) * 5;

            pa[i + 2] = z; // Set Z height
        }

        geo.computeVertexNormals();
        return { geometry: geo };
    }, []);

    return (
        <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -5, 0]}>
            <mesh ref={meshRef} geometry={geometry} receiveShadow>
                <meshStandardMaterial
                    color="#1e1e2e"
                    side={DoubleSide}
                    roughness={0.8}
                    metalness={0.2}
                    emissive="#001020"
                />
            </mesh>

            {/* Wireframe Overlay for tech look */}
            <mesh geometry={geometry} position={[0, 0, 0.05]}>
                <meshBasicMaterial color="#00cyan" wireframe transparent opacity={0.1} />
            </mesh>
        </group>
    );
}
