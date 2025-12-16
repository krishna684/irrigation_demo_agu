# FlowState Irrigation Demo

A cinematic, full-screen interactive web application used to demonstrate smart irrigation automation systems. It features a polished, video-like experience with real-time Home Assistant integration capabilities.

## Features

- **Cinematic Visualization**: 10-step guided animation explaining the full IoT data lifecycle.
- **Dual Modes**: 
  - **Simulation Mode**: Runs safe, visual-only demonstrations.
  - **Live Mode**: Connects to real hardware via Home Assistant API to trigger pumps/valves during the demo.
- **Glassmorphism UI**: High-end, minimal interface designed for large screens and presentations.
- **Safety First**: Dedicated Emergency Stop functionality that immediately overrides hardware commands.
- **Automatic Reset**: Seamlessly loops back to the start screen after a successful run.

## Tech Stack

- **React 18**
- **Framer Motion** (Animation)
- **Tailwind CSS** (Styling)
- **Lucide React** (Icons)
- **Recharts** (Data Visualization)

## Configuration

### Home Assistant Integration
The application connects to Home Assistant to control real hardware in Live Mode. 
Sensitive configuration details (URL and Token) are managed in `services/haService.ts`.

To configure for your environment, edit `services/haService.ts`:

```typescript
private settings: HASettings = {
  url: 'http://homeassistant.local:8123', // Your HA Instance URL
  token: 'YOUR_LONG_LIVED_ACCESS_TOKEN',   // Your HA Token
  entityId: 'switch.irrigation_valve_main' // The entity to toggle
};
```

*Note: In a production environment, these should be loaded via environment variables or a secure backend proxy.*

## Usage

1. **Start Screen**: Choose between Simulation or Live Mode.
2. **Playback**: Click "Start Demonstration". The app proceeds automatically through 10 scenes.
3. **Controls**: A minimal control deck appears at the bottom on mouse movement. Use it to Pause, Resume, or Emergency Stop.
4. **Completion**: The system automatically resets to the start screen after the "Shutdown" phase.

## Installation

No build step required for this preview. It uses ES modules and CDN imports.
To run locally, serve the root directory with a static file server:

```bash
npx serve .
```
