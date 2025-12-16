import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SceneWrapperProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  isActive: boolean;
}

export const SceneWrapper: React.FC<SceneWrapperProps> = ({ children, title, subtitle, isActive }) => {
  if (!isActive) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="absolute inset-0 flex flex-col items-center justify-center p-4 md:p-8 z-10"
    >
      <div className="flex-1 w-full flex items-center justify-center relative overflow-y-auto md:overflow-visible">
        {/* Added overflow handling for small vertical screens */}
        <div className="w-full h-full flex items-center justify-center">
          {children}
        </div>
      </div>
      
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mb-20 md:mb-24 text-center z-20 bg-black/60 md:bg-black/40 backdrop-blur-md px-6 py-3 md:px-8 md:py-4 rounded-2xl border border-white/10 w-[90%] md:w-auto"
      >
        <h2 className="text-xl md:text-3xl font-bold text-white mb-1 md:mb-2 tracking-tight leading-tight">{title}</h2>
        <p className="text-cyan-400 font-medium uppercase tracking-widest text-[10px] md:text-sm animate-pulse truncate">
          {subtitle}
        </p>
      </motion.div>
    </motion.div>
  );
};