import { motion } from 'framer-motion';
import React from 'react';

interface MotionContainerProps {
    children: React.ReactNode;
    delay?: number;
    className?: string;
}

const MotionContainer: React.FC<MotionContainerProps> = ({ children, delay = 0, className = "" }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

export default MotionContainer;
