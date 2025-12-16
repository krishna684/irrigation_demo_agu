import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, Square, AlertOctagon
} from 'lucide-react';
import { AppMode, SceneIndex, SceneState } from './types';
import { haService } from './services/haService';
import { IntroScreen } from './components/IntroScreen';

// Import all scenes
import { 
  SceneSensors, SceneExternalData, SceneAggregation, SceneAnalysis, SceneDashboard 
} from './components/ScenesPhases1';
import { 
  SceneCommandGen, SceneTransmission, SceneActuation, SceneMonitoring, SceneShutdown 
} from './components/ScenesPhases2';

const getSceneDuration = (sceneIndex: SceneIndex): number => {
  // Actuation scene needs time for 3 valves x 6 seconds + buffer
  if (sceneIndex === SceneIndex.ACTUATION) return 20000; 
  return 6000; // Default 6 seconds for other scenes
};

const App: React.FC = () => {
  const [currentScene, setCurrentScene] = useState<SceneIndex>(SceneIndex.SENSOR_DATA);
  const [appState, setAppState] = useState<SceneState>(SceneState.IDLE);
  const [mode, setMode] = useState<AppMode>(AppMode.SIMULATION);
  
  // Controls visibility state
  const [controlsVisible, setControlsVisible] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Mouse Activity Handler (Auto-hide controls) ---
  useEffect(() => {
    const handleMouseMove = () => {
      setControlsVisible(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      
      // Only auto-hide if we are playing
      if (appState === SceneState.PLAYING) {
        controlsTimeoutRef.current = setTimeout(() => {
          setControlsVisible(false);
        }, 2500);
      }
    };
    
    // Initial check
    if (appState === SceneState.PLAYING) {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => setControlsVisible(false), 2500);
    } else {
        setControlsVisible(true);
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchstart', handleMouseMove); // Mobile support
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchstart', handleMouseMove);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [appState]);


  // --- Timer & Scene Logic ---
  useEffect(() => {
    if (appState === SceneState.PLAYING) {
      const duration = getSceneDuration(currentScene);

      if (currentScene === SceneIndex.SHUTDOWN) {
        // Wait for shutdown scene to finish visual, then mark completed
         timerRef.current = setTimeout(() => {
            setAppState(SceneState.COMPLETED);
         }, duration);
      } else {
         // Advance to next scene
         timerRef.current = setTimeout(() => {
            setCurrentScene((prev) => prev + 1);
         }, duration);
      }
    } else if (appState === SceneState.COMPLETED) {
      // Auto-reset after a brief hold on the completion screen
      timerRef.current = setTimeout(() => {
        handleReset();
      }, 4000); // 4 seconds hold to read "Complete"
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [appState, currentScene]);

  // --- Handlers ---
  const handleStart = () => {
    setCurrentScene(SceneIndex.SENSOR_DATA);
    setAppState(SceneState.PLAYING);
  };

  const handlePause = () => setAppState(SceneState.PAUSED);
  const handleResume = () => setAppState(SceneState.PLAYING);

  const handleReset = () => {
    // Graceful fade out to IDLE
    if (mode === AppMode.LIVE) haService.turnOffIrrigation();
    setAppState(SceneState.IDLE);
    // Slight delay to reset scene index so user doesn't see jump during fade out
    setTimeout(() => setCurrentScene(SceneIndex.SENSOR_DATA), 500);
  };

  const handleStop = () => {
     handleReset();
  };

  const toggleMode = () => {
    setMode(prev => prev === AppMode.SIMULATION ? AppMode.LIVE : AppMode.SIMULATION);
  };

  const handleEmergencyStop = () => {
    setAppState(SceneState.EMERGENCY_STOP);
    if (timerRef.current) clearTimeout(timerRef.current);
    haService.turnOffIrrigation(); // Immediate Hardware Off
  };

  // --- Render ---
  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden text-slate-100 selection:bg-cyan-500/30 font-sans">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black pointer-events-none" />
      
      {/* --- Main Content Switcher --- */}
      <AnimatePresence mode='wait'>
         {appState === SceneState.IDLE ? (
             <IntroScreen 
                key="intro"
                onStart={handleStart} 
                mode={mode} 
                onToggleMode={toggleMode} 
             />
         ) : (
            <motion.div 
               key="scenes"
               className="w-full h-full relative z-0"
               exit={{ opacity: 0, filter: 'blur(20px)' }}
               transition={{ duration: 1.2 }}
            >
               <SceneSensors currentScene={currentScene} />
               <SceneExternalData currentScene={currentScene} />
               <SceneAggregation currentScene={currentScene} />
               <SceneAnalysis currentScene={currentScene} />
               <SceneDashboard currentScene={currentScene} />
               <SceneCommandGen currentScene={currentScene} mode={mode} onEmergencyStop={handleEmergencyStop} />
               <SceneTransmission currentScene={currentScene} mode={mode} onEmergencyStop={handleEmergencyStop} />
               <SceneActuation currentScene={currentScene} mode={mode} onEmergencyStop={handleEmergencyStop} />
               <SceneMonitoring currentScene={currentScene} mode={mode} onEmergencyStop={handleEmergencyStop} />
               <SceneShutdown currentScene={currentScene} mode={mode} onEmergencyStop={handleEmergencyStop} />
            </motion.div>
         )}
      </AnimatePresence>

      {/* --- Emergency Stop Overlay --- */}
      {appState === SceneState.EMERGENCY_STOP && (
        <div className="absolute inset-0 z-[100] bg-red-950/95 flex flex-col items-center justify-center backdrop-blur-md p-4">
          <AlertOctagon size={80} className="text-red-500 mb-6 md:mb-8 animate-pulse md:w-32 md:h-32" />
          <h1 className="text-3xl md:text-6xl font-bold text-white mb-2 md:mb-4 tracking-tight text-center">EMERGENCY STOP</h1>
          <p className="text-red-200 text-lg md:text-2xl mb-8 md:mb-12 text-center">System Halted. Valves Closed. Pump Off.</p>
          <button onClick={handleReset} className="px-8 py-3 md:px-10 md:py-4 bg-white text-red-900 font-bold rounded-full hover:bg-gray-200 transition-transform hover:scale-105 shadow-2xl text-sm md:text-base">
            RESET SYSTEM
          </button>
        </div>
      )}

      {/* --- Cinematic Control Deck (Compact) --- */}
      {appState !== SceneState.IDLE && appState !== SceneState.EMERGENCY_STOP && (
          <div className={`fixed bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-700 ease-in-out w-[90%] md:w-auto ${controlsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
             <div className="flex items-center justify-between gap-2 md:gap-4 px-4 py-2 md:px-5 md:py-2.5 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-full shadow-2xl hover:bg-slate-900/80 transition-colors">
                
                <div className="flex items-center gap-2">
                    {/* Play/Pause */}
                    {appState === SceneState.PLAYING ? (
                       <button onClick={handlePause} className="text-white hover:text-cyan-400 transition-colors p-1.5">
                          <Pause size={20} fill="currentColor" className="opacity-90 md:w-5 md:h-5 w-4 h-4" />
                       </button>
                    ) : (
                       <button onClick={handleResume} className="text-white hover:text-cyan-400 transition-colors p-1.5">
                          <Play size={20} fill="currentColor" className="opacity-90 md:w-5 md:h-5 w-4 h-4" />
                       </button>
                    )}

                    {/* Stop / Reset */}
                    <button onClick={handleStop} className="text-white hover:text-red-400 transition-colors p-1.5" title="Stop & Reset">
                       <Square size={18} fill="currentColor" className="opacity-90 md:w-4.5 md:h-4.5 w-4 h-4" />
                    </button>
                </div>

                {/* Scene Indicator */}
                <div className="flex flex-col items-center min-w-[60px] md:w-20">
                   <span className="text-[8px] md:text-[10px] text-slate-400 font-mono tracking-widest uppercase mb-0.5">Scene</span>
                   <span className="text-xs md:text-sm font-bold text-white font-mono">
                      {String(currentScene + 1).padStart(2, '0')} <span className="text-slate-600">/</span> 10
                   </span>
                </div>

                {/* Emergency Stop Mini */}
                <button 
                   onClick={handleEmergencyStop}
                   className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-full text-red-400 hover:bg-red-500 hover:text-white transition-all text-[8px] md:text-[10px] font-bold tracking-wider whitespace-nowrap"
                >
                   <AlertOctagon size={12} className="md:w-3.5 md:h-3.5" />
                   STOP
                </button>
             </div>
          </div>
      )}

      {/* --- Bottom Progress Line --- */}
      {appState !== SceneState.IDLE && (
         <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5 z-40">
            <motion.div 
              className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]" 
              animate={{ width: `${((currentScene + 1) / 10) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
         </div>
      )}
    </div>
  );
};

export default App;