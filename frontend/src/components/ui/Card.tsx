import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    title?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', style, title }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-[var(--card)] backdrop-blur-xl border border-[var(--glass-border)] rounded-2xl p-6 shadow-2xl ${className}`}
            style={style}
        >
            {title && (
                <h3 className="text-[var(--foreground)] text-lg font-semibold mb-4 tracking-wide uppercase opacity-80">
                    {title}
                </h3>
            )}
            {children}
        </motion.div>
    );
};
