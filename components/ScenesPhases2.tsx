import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Cpu, Wifi, Check, Power,
  Zap, CircleDot, CloudRain, Wind, Server, Activity
} from 'lucide-react';
import { SceneWrapper } from './SceneWrapper';
import { SceneIndex, AppMode } from '../types';
import { haService, ValveType } from '../services/haService';

interface ScenesProps {
  currentScene: number;
  mode: AppMode;
  onEmergencyStop: () => void;
}

// Scene 6: Command Generation
export const SceneCommandGen: React.FC<ScenesProps> = ({ currentScene }) => {
  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.COMMAND_GEN}
      title="Command Generation"
      subtitle="Generating irrigation control commands..."
    >
      <div className="flex flex-col items-center">
        <motion.div 
          className="bg-slate-800 p-6 md:p-8 rounded-2xl border-2 border-green-500/50 mb-8 relative overflow-hidden"
          initial={{ width: 150 }}
          animate={{ width: 300 }} // Width adjusted visually for responsiveness via max-width logic if needed, but 300px fits most mobiles
          transition={{ duration: 1 }}
        >
           <motion.div className="absolute inset-0 bg-green-500/10" animate={{ x: ['-100%', '100%'] }} transition={{ duration: 1.5, repeat: Infinity }} />
           <div className="flex items-center justify-center gap-2 md:gap-4 text-green-400 font-mono text-lg md:text-xl">
              <Zap size={20} className="md:w-6 md:h-6" />
              <span className="text-sm md:text-base">CMD: SEQ_START</span>
           </div>
        </motion.div>
        
        <div className="flex gap-4">
          {[1,2,3].map(i => (
             <motion.div 
                key={i}
                className="w-10 h-14 md:w-12 md:h-16 bg-slate-700 border border-slate-500 rounded flex items-center justify-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.3 }}
             >
                <span className="font-mono text-xs text-slate-300">0{i}</span>
             </motion.div>
          ))}
        </div>
      </div>
    </SceneWrapper>
  );
};

// Scene 7: Transmission
export const SceneTransmission: React.FC<ScenesProps> = ({ currentScene }) => {
  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.TRANSMISSION}
      title="Control Pipeline"
      subtitle="Transmitting commands through the control pipeline..."
    >
      {/* Mobile: Vertical Pipeline. Desktop: Horizontal Pipeline */}
      <div className="flex flex-col md:flex-row items-center justify-between w-full max-w-sm md:max-w-5xl px-4 md:px-12 relative h-[60vh] md:h-auto gap-8 md:gap-0">
        
        {/* Connection Line (Desktop) */}
        <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-slate-700 -z-10" />
        {/* Connection Line (Mobile) */}
        <div className="md:hidden absolute left-1/2 top-0 bottom-0 w-1 bg-slate-700 -z-10 -translate-x-1/2" />
        
        {/* Moving Packet (Desktop) */}
        <motion.div 
          className="hidden md:block absolute top-1/2 left-24 w-4 h-4 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.8)] z-0"
          animate={{ left: ["10%", "50%", "90%"] }}
          transition={{ duration: 3, ease: "linear", repeat: Infinity }}
          style={{ translateY: "-50%" }}
        />
        {/* Moving Packet (Mobile) */}
         <motion.div 
          className="md:hidden absolute left-1/2 top-10 w-4 h-4 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.8)] z-0 -translate-x-1/2"
          animate={{ top: ["10%", "50%", "90%"] }}
          transition={{ duration: 3, ease: "linear", repeat: Infinity }}
        />

        <DeviceNode icon={Server} label="Cloud" delay={0} />
        <DeviceNode icon={Cpu} label="Gateway" delay={0.5} active />
        <DeviceNode icon={Wifi} label="ESP32" delay={1.0} />
      </div>
    </SceneWrapper>
  );
};

const DeviceNode = ({ icon: Icon, label, delay, active }: any) => (
  <motion.div 
    className={`flex flex-col items-center bg-slate-900 p-4 md:p-6 rounded-2xl border-2 z-10 w-32 md:w-auto ${active ? 'border-cyan-500 shadow-lg shadow-cyan-500/20' : 'border-slate-700'}`}
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    transition={{ delay }}
  >
    <Icon size={32} className={`md:w-12 md:h-12 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
    <span className="mt-2 md:mt-4 font-bold text-slate-200 text-sm md:text-base text-center">{label}</span>
  </motion.div>
);

// Scene 8: Actuation (Hardware Trigger)
export const SceneActuation: React.FC<ScenesProps> = ({ currentScene, mode }) => {
  const [activeValve, setActiveValve] = useState<ValveType | null>(null);
  const [pumpActive, setPumpActive] = useState(false);

  useEffect(() => {
    if (currentScene !== SceneIndex.ACTUATION) return;

    let mounted = true;

    const runSequence = async () => {
      // 1. Turn Pump ON
      if (mounted) setPumpActive(true);
      if (mode === AppMode.LIVE) await haService.setPump(true);
      
      const sequence: ValveType[] = ['micro', 'drip', 'sprinkler'];
      const delayMs = 6000;

      for (const valve of sequence) {
        if (!mounted) break;
        
        // Turn Valve ON
        setActiveValve(valve);
        if (mode === AppMode.LIVE) await haService.setValve(valve, true);

        // Wait 6 seconds
        await new Promise(r => setTimeout(r, delayMs));
        
        if (!mounted) break;
        
        // Turn Valve OFF
        if (mode === AppMode.LIVE) await haService.setValve(valve, false);
      }

      // Sequence Complete: Turn everything OFF
      if (mounted) {
        setActiveValve(null);
        setPumpActive(false);
        if (mode === AppMode.LIVE) await haService.stopAll();
      }
    };

    runSequence();

    return () => {
      mounted = false;
      if (mode === AppMode.LIVE) haService.stopAll();
    };
  }, [currentScene, mode]);

  const valves = [
    { type: 'micro', label: 'Micro', icon: CircleDot },
    { type: 'drip', label: 'Drip', icon: Wind },
    { type: 'sprinkler', label: 'Sprinkler', icon: CloudRain }
  ];

  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.ACTUATION}
      title="Field Actuation"
      subtitle={mode === AppMode.LIVE ? "LIVE Sequence: Pump → Micro → Drip → Sprinkler" : "Simulating: Pump → Micro → Drip → Sprinkler"}
    >
      <div className="relative w-full max-w-5xl flex flex-col md:flex-row items-center justify-between px-4 md:px-8 gap-8 md:gap-0">
        
        {/* PUMP Section */}
        <div className="flex flex-col items-center z-10">
            <motion.div 
              className={`w-24 h-24 md:w-32 md:h-32 border-4 rounded-full flex items-center justify-center shadow-xl transition-all duration-500 ${pumpActive ? 'bg-slate-900 border-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.5)]' : 'bg-slate-900 border-slate-700'}`}
            >
               <Power size={48} className={`md:w-16 md:h-16 ${pumpActive ? "text-cyan-500 animate-pulse" : "text-slate-600"}`} />
            </motion.div>
            <span className="mt-2 md:mt-4 font-bold text-slate-300 text-sm md:text-lg uppercase tracking-widest">Main Pump</span>
            {pumpActive && <div className="mt-1 md:mt-2 text-green-400 font-mono text-xs md:text-sm animate-pulse">ACTIVE</div>}
        </div>

        {/* Piping Animation (Desktop) */}
        <div className="hidden md:block flex-1 h-2 bg-slate-800 mx-4 relative overflow-hidden rounded-full">
            {pumpActive && (
              <motion.div 
                className="absolute inset-0 bg-cyan-500"
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
            )}
        </div>
         {/* Piping Animation (Mobile - Vertical) */}
        <div className="md:hidden w-2 h-16 bg-slate-800 my-2 relative overflow-hidden rounded-full">
            {pumpActive && (
              <motion.div 
                className="absolute inset-0 bg-cyan-500"
                initial={{ y: '-100%' }}
                animate={{ y: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
            )}
        </div>

        {/* VALVES Section */}
        <div className="flex flex-col gap-3 md:gap-6 w-full md:w-auto">
            {valves.map((v) => {
               const isActive = v.type === activeValve;
               return (
                  <motion.div 
                    key={v.type}
                    className={`relative flex items-center gap-4 p-3 md:p-4 rounded-xl border-2 transition-all duration-500 w-full md:min-w-[280px] ${isActive ? 'bg-slate-800 border-cyan-500 scale-105 shadow-[0_0_30px_rgba(6,182,212,0.3)]' : 'bg-slate-900 border-slate-700 opacity-60'}`}
                  >
                     <div className={`p-2 md:p-3 rounded-full ${isActive ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-500'}`}>
                        <v.icon size={20} className="md:w-6 md:h-6" />
                     </div>
                     <div className="flex flex-col">
                        <span className={`font-bold text-xs md:text-sm uppercase ${isActive ? 'text-white' : 'text-slate-500'}`}>{v.label}</span>
                        <span className="text-[10px] md:text-xs font-mono text-slate-400">{isActive ? 'STATUS: OPEN' : 'STATUS: CLOSED'}</span>
                     </div>
                     
                     {/* Active Indicator */}
                     {isActive && (
                        <motion.div 
                          className="absolute right-4 w-3 h-3 bg-green-500 rounded-full"
                          animate={{ opacity: [1, 0.4, 1] }}
                          transition={{ duration: 0.8, repeat: Infinity }}
                        />
                     )}
                  </motion.div>
               );
            })}
        </div>

      </div>
      
      {mode === AppMode.LIVE && (
          <div className="absolute bottom-4 md:bottom-12 bg-red-500/20 border border-red-500 text-red-400 px-4 py-1 md:px-6 md:py-2 rounded-full text-xs md:text-sm font-bold animate-pulse shadow-lg text-center">
            LIVE HARDWARE CONTROL
          </div>
      )}
    </SceneWrapper>
  );
};

// Scene 9: Monitoring
export const SceneMonitoring: React.FC<ScenesProps> = ({ currentScene }) => {
  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.MONITORING}
      title="Real-time Monitoring"
      subtitle="Monitoring irrigation in real time..."
    >
      <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-center">
        {/* Moisture Gauge */}
        <div className="flex flex-col items-center">
          <div className="w-40 h-64 md:w-48 md:h-80 bg-slate-800 rounded-3xl relative overflow-hidden border-2 border-slate-600 shadow-2xl">
             <motion.div 
                className="absolute bottom-0 left-0 right-0 bg-blue-500/80"
                initial={{ height: "18%" }}
                animate={{ height: "45%" }}
                transition={{ duration: 4, ease: "linear" }}
             >
                <div className="absolute inset-0 animate-[wave_2s_infinite_linear] opacity-50 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAwIDEyMCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ibm9uZSI+PHBhdGggZD0iTTAgMGw0MCAxMC41YzQwIDEwLjUgODAgMjEgMTIwIDIxczgwLTEwLjUgMTIwLTIxIDEyMC0yMSAxNjAgLTEwLjUgODAgMjEgMTIwIDIxdjEwMGgtMTIwMHoiIGZpbGw9IiNmZmYiIG9wYWNpdHk9IjAuMiIvPjwvc3ZnPg==')] bg-repeat-x bg-[length:200%_auto]"></div>
             </motion.div>
             <div className="absolute inset-0 flex items-center justify-center p-2 text-center">
                <motion.span className="text-xl md:text-2xl font-bold text-white drop-shadow-md break-words w-full">
                   Increasing...
                </motion.span>
             </div>
          </div>
          <span className="mt-4 font-mono text-slate-400 uppercase tracking-wider text-sm">Soil Moisture</span>
        </div>
        
        {/* Flow Indicator */}
        <div className="bg-slate-900 p-6 md:p-8 rounded-xl border border-slate-700 flex flex-col items-center gap-4 shadow-xl">
           <div className="relative">
              <Activity className="text-green-500 w-10 h-10 md:w-12 md:h-12" />
              <motion.div 
                className="absolute inset-0 bg-green-500/20 rounded-full blur-lg"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
           </div>
           <div className="text-lg md:text-2xl font-mono text-white mt-2">Flow Rate: 12 L/min</div>
           <div className="text-[10px] md:text-xs text-slate-500 uppercase tracking-widest">Steady Flow Detected</div>
        </div>
      </div>
    </SceneWrapper>
  );
};

// Scene 10: Shutdown
export const SceneShutdown: React.FC<ScenesProps> = ({ currentScene, mode }) => {
  useEffect(() => {
    if (currentScene === SceneIndex.SHUTDOWN && mode === AppMode.LIVE) {
      console.log("Triggering Hardware OFF");
      haService.stopAll();
    }
  }, [currentScene, mode]);

  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.SHUTDOWN}
      title="System Shutdown"
      subtitle="Target moisture reached. Irrigation completed."
    >
      <motion.div 
        className="flex flex-col items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="relative">
          <motion.div
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-green-500 flex items-center justify-center shadow-[0_0_50px_rgba(34,197,94,0.5)]"
          >
            <Check size={48} className="text-white md:w-16 md:h-16" />
          </motion.div>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-bold text-white mt-6 md:mt-8 mb-4">Complete</h1>
        <p className="text-slate-400 text-lg md:text-xl max-w-md text-center px-4">
           Irrigation cycle finished successfully.
           <br/>
           <span className="text-slate-500 text-sm mt-2 block animate-pulse">Returning to start...</span>
        </p>
      </motion.div>
    </SceneWrapper>
  );
};