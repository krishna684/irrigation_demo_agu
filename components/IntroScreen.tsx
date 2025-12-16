import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Monitor } from 'lucide-react';
import { AppMode } from '../types';

interface IntroScreenProps {
  onStart: () => void;
  mode: AppMode;
  onToggleMode: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({ onStart, mode, onToggleMode }) => {
  return (
    <motion.div 
      key="intro-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      transition={{ duration: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-50 bg-slate-900/90 backdrop-blur-sm p-4"
    >
      <motion.div 
         initial={{ opacity: 0, y: 20 }} 
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: 0.3 }}
         className="text-center w-full max-w-3xl"
      >
         <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-4 md:mb-6 tracking-tight leading-tight">
           FlowState Irrigation
         </h1>
         <p className="text-slate-400 text-base md:text-xl max-w-2xl mx-auto mb-8 md:mb-12 leading-relaxed px-4">
           A cinematic demonstration of end-to-end smart agriculture automation. 
           <br />
           <span className="text-slate-500 text-xs md:text-sm mt-2 block">Select a mode and begin the experience.</span>
         </p>
         
         <button 
           onClick={onStart}
           className="group relative px-8 py-3 md:px-12 md:py-5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full font-bold text-lg md:text-xl transition-all hover:scale-105 shadow-[0_0_40px_rgba(8,145,178,0.4)] hover:shadow-[0_0_60px_rgba(8,145,178,0.6)] w-full md:w-auto max-w-xs"
         >
           Start Demonstration
         </button>
         
         <div className="mt-8 md:mt-12 flex gap-4 md:gap-6 justify-center items-center flex-col md:flex-row">
            <button 
              onClick={onToggleMode}
              className={`flex items-center gap-3 px-6 py-3 rounded-full border transition-all duration-300 w-full md:w-auto justify-center ${mode === AppMode.LIVE ? 'border-red-500 bg-red-500/10 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'border-slate-700 hover:bg-slate-800 text-slate-400 hover:text-white'}`}
            >
              {mode === AppMode.LIVE ? <Activity size={20} /> : <Monitor size={20} />}
              <span className="font-mono text-xs md:text-sm tracking-wider">{mode === AppMode.LIVE ? 'LIVE CONTROL ACTIVE' : 'SIMULATION MODE'}</span>
            </button>
         </div>
      </motion.div>
    </motion.div>
  );
};