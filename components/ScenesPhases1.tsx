import React from 'react';
import { motion } from 'framer-motion';
import { 
  CloudRain, Thermometer, Wind, Droplets, Waves, 
  Database, Activity, Globe, Sun, CheckCircle2, XCircle
} from 'lucide-react';
import { SceneWrapper } from './SceneWrapper';
import { SceneIndex } from '../types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';

interface ScenesProps {
  currentScene: number;
}

// Scene 1: Sensor Data
export const SceneSensors: React.FC<ScenesProps> = ({ currentScene }) => {
  const sensors = [
    { icon: Droplets, label: "Soil Moisture", val: "42%", color: "text-blue-400" },
    { icon: Thermometer, label: "Temperature", val: "28°C", color: "text-red-400" },
    { icon: CloudRain, label: "Rainfall", val: "0mm", color: "text-cyan-300" },
    { icon: Waves, label: "Tank Level", val: "85%", color: "text-indigo-400" },
    { icon: Wind, label: "Pressure", val: "1013hPa", color: "text-emerald-400" },
  ];

  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.SENSOR_DATA}
      title="Field Sensor Data Collection"
      subtitle="Collecting real-time field sensor data..."
    >
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-8 w-full max-w-4xl">
        {sensors.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
            className="bg-slate-800/50 border border-slate-700 p-4 md:p-6 rounded-xl backdrop-blur-sm flex flex-col items-center justify-center min-h-[140px] md:min-h-auto"
          >
            <s.icon size={32} className={`mb-3 md:mb-4 md:w-12 md:h-12 ${s.color}`} />
            <h3 className="text-slate-400 text-[10px] md:text-sm uppercase font-bold text-center">{s.label}</h3>
            <span className="text-xl md:text-3xl font-mono mt-1 md:mt-2 text-white">{s.val}</span>
            <motion.div 
              className="w-full h-1 bg-slate-700 mt-3 md:mt-4 overflow-hidden rounded-full"
            >
               <motion.div 
                  className={`h-full ${s.color.replace('text', 'bg')}`}
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.5, delay: i * 0.2 }}
               />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </SceneWrapper>
  );
};

// Scene 2: External Data
export const SceneExternalData: React.FC<ScenesProps> = ({ currentScene }) => {
  const dataStreams = [
    { label: "Climate Engine (PET)", icon: Sun, color: "text-yellow-400" },
    { label: "OpenMeteo Forecast", icon: CloudRain, color: "text-blue-400" },
    { label: "Soil Type DB", icon: Database, color: "text-purple-400" },
    { label: "Satellite Imagery", icon: Globe, color: "text-green-400" }
  ];

  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.EXTERNAL_DATA}
      title="Open-Source Data Ingestion"
      subtitle="Integrating open-source environmental data..."
    >
      <div className="relative w-full max-w-4xl h-[60vh] md:h-96 flex items-center justify-center">
        {/* Central Hub */}
        <motion.div 
          className="absolute z-10 bg-blue-900/40 p-8 md:p-12 rounded-full border-2 border-blue-500/50 backdrop-blur-md"
          animate={{ boxShadow: ["0 0 20px rgba(59,130,246,0.2)", "0 0 60px rgba(59,130,246,0.6)", "0 0 20px rgba(59,130,246,0.2)"] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Globe size={48} className="text-blue-300 md:w-16 md:h-16" />
        </motion.div>

        {/* Incoming Streams - Responsive positioning using percentages */}
        {dataStreams.map((stream, i) => (
          <motion.div
            key={i}
            className="absolute"
            // Using percentages ensures items don't fly off screen on mobile
            initial={{ opacity: 0, x: i % 2 === 0 ? '-40vw' : '40vw', y: i < 2 ? '-30vh' : '30vh' }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 1.5, delay: i * 0.3, type: "spring" }}
          >
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3 bg-slate-800/80 px-3 py-2 md:px-4 md:py-2 rounded-lg border border-slate-600 shadow-lg min-w-[120px] md:min-w-[200px] text-center md:text-left">
               <stream.icon className={stream.color} size={20} />
               <span className="text-xs md:text-sm font-mono font-bold text-slate-200">{stream.label}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </SceneWrapper>
  );
};

// Scene 3: Aggregation
export const SceneAggregation: React.FC<ScenesProps> = ({ currentScene }) => {
  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.AGGREGATION}
      title="Data Aggregation & Processing"
      subtitle="Aggregating and preprocessing incoming data..."
    >
      <div className="relative flex items-center justify-center w-full h-full">
        {/* Particles merging - Scale distance based on viewport logic implied by small wrapper */}
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full"
            initial={{ 
              x: 0, 
              y: 0,
              opacity: 0 
            }}
            // Using a Keyframe animation with responsive-ish values (simulated by small movement if we wanted, but here we keep pixels. 
            // Better to use smaller pixel values for mobile safety)
            animate={{ 
              x: [Math.cos(i * 30) * 150, 0], // Reduced radius for safety
              y: [Math.sin(i * 30) * 150, 0],
              opacity: [0, 1, 0],
              scale: [1, 2, 0]
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity, 
              delay: i * 0.1,
              ease: "easeInOut"
            }}
          />
        ))}
        <motion.div 
          className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center z-10"
          animate={{ scale: [1, 1.2, 1], rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        >
          <Activity className="text-white w-10 h-10 md:w-12 md:h-12" />
        </motion.div>
      </div>
    </SceneWrapper>
  );
};

// Scene 4: Analysis
export const SceneAnalysis: React.FC<ScenesProps> = ({ currentScene }) => {
  return (
    <SceneWrapper 
      isActive={currentScene === SceneIndex.ANALYSIS}
      title="Decision Logic Engine"
      subtitle="Analyzing conditions and making irrigation decisions..."
    >
      <div className="bg-slate-900/80 border border-slate-700 p-4 md:p-8 rounded-2xl w-full max-w-2xl font-mono text-xs md:text-sm shadow-2xl mx-4">
        <div className="space-y-4 md:space-y-6">
          <ConditionRow label="Check Moisture < 30%" value="Current: 18%" passed={true} delay={0.2} />
          <ConditionRow label="Check Rainfall (24h) = 0" value="Current: 0mm" passed={true} delay={1.2} />
          <ConditionRow label="Check PET > 3mm" value="Current: 4.2mm" passed={true} delay={1.8} />
          <ConditionRow label="Check Tank Level > 10%" value="Current: 85%" passed={true} delay={2.4} />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 3.5 }}
            className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4"
          >
            <span className="text-lg md:text-xl text-slate-300">DECISION RESULT:</span>
            <span className="text-xl md:text-2xl font-bold text-green-400 animate-pulse bg-green-400/10 px-4 py-2 rounded text-center">
              IRRIGATION REQUIRED
            </span>
          </motion.div>
        </div>
      </div>
    </SceneWrapper>
  );
};

const ConditionRow = ({ label, value, passed, delay }: { label: string, value: string, passed: boolean, delay: number }) => (
  <motion.div 
    className="flex items-center justify-between p-3 md:p-4 bg-slate-800 rounded-lg"
    initial={{ x: -20, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    transition={{ delay }}
  >
    <div className="flex flex-col">
      <span className="text-slate-200 font-bold">{label}</span>
      <span className="text-slate-400">{value}</span>
    </div>
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: delay + 0.5, type: 'spring' }}
    >
      {passed ? <CheckCircle2 className="text-green-500 w-6 h-6 md:w-8 md:h-8" /> : <XCircle className="text-red-500 w-6 h-6 md:w-8 md:h-8" />}
    </motion.div>
  </motion.div>
);

// Scene 5: Dashboard
export const SceneDashboard: React.FC<ScenesProps> = ({ currentScene }) => {
    const data = [
      { name: 'Mon', moisture: 40 },
      { name: 'Tue', moisture: 35 },
      { name: 'Wed', moisture: 30 },
      { name: 'Thu', moisture: 25 },
      { name: 'Fri', moisture: 18 }, // Current dip
      { name: 'Sat', moisture: 45 }, // Projected
      { name: 'Sun', moisture: 42 },
    ];

    return (
      <SceneWrapper 
        isActive={currentScene === SceneIndex.DASHBOARD}
        title="System Dashboard"
        subtitle="Visualizing system state and decisions..."
      >
        <div className="w-full max-w-6xl flex flex-col md:flex-row gap-4 md:gap-6 h-full max-h-[60vh] md:max-h-[55vh]">
           {/* Main Chart */}
           <div className="flex-1 bg-slate-900/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-4 md:p-6 flex flex-col shadow-xl min-h-[300px]">
             <h3 className="text-white text-lg font-bold mb-4">Soil Moisture Trend</h3>
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={data}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                  />
                  <Bar dataKey="moisture" radius={[4, 4, 0, 0]}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.moisture < 20 ? '#ef4444' : '#06b6d4'} />
                    ))}
                  </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>

           {/* Metrics Sidebar */}
           <div className="w-full md:w-72 flex flex-row md:flex-col gap-4">
              <div className="bg-slate-800/80 p-4 md:p-6 rounded-xl border border-slate-700 shadow-lg flex-1 flex flex-col justify-center items-center md:items-start">
                  <div className="flex items-center gap-2 mb-1 md:mb-2 text-slate-400">
                      <Sun size={16} className="text-yellow-400 md:w-5 md:h-5" />
                      <span className="text-[10px] md:text-sm uppercase font-bold tracking-wider">Daily PET</span>
                  </div>
                  <div className="text-2xl md:text-4xl font-mono text-yellow-400 font-bold">4.2<span className="text-sm md:text-lg text-slate-500 ml-1 md:ml-2">mm</span></div>
              </div>
              <div className="bg-slate-800/80 p-4 md:p-6 rounded-xl border border-slate-700 shadow-lg flex-1 flex flex-col justify-center items-center md:items-start">
                  <div className="flex items-center gap-2 mb-1 md:mb-2 text-slate-400">
                      <Droplets size={16} className="text-blue-400 md:w-5 md:h-5" />
                      <span className="text-[10px] md:text-sm uppercase font-bold tracking-wider">VPD</span>
                  </div>
                  <div className="text-2xl md:text-4xl font-mono text-blue-400 font-bold">1.2<span className="text-sm md:text-lg text-slate-500 ml-1 md:ml-2">kPa</span></div>
              </div>
           </div>
        </div>
      </SceneWrapper>
    );
};
