export enum AppMode {
  SIMULATION = 'SIMULATION',
  LIVE = 'LIVE'
}

export enum SceneState {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
  EMERGENCY_STOP = 'EMERGENCY_STOP'
}

export enum SceneIndex {
  SENSOR_DATA = 0,
  EXTERNAL_DATA = 1,
  AGGREGATION = 2,
  ANALYSIS = 3,
  DASHBOARD = 4,
  COMMAND_GEN = 5,
  TRANSMISSION = 6,
  ACTUATION = 7,
  MONITORING = 8,
  SHUTDOWN = 9
}

export interface HASettings {
  url: string;
  token: string;
  entityId: string; // The switch/valve entity ID
}

export interface SystemMetrics {
  soilMoisture: number;
  temperature: number;
  humidity: number;
  pressure: number;
  tankLevel: number;
  isRaining: boolean;
}