import { HASettings } from '../types';

export type ValveType = 'micro' | 'drip' | 'sprinkler';

class HomeAssistantService {
  private settings: HASettings = {
    url: 'http://homeassistant.local:8123',
    token: '',
    entityId: 'switch.irrigation_pump' // Primary pump
  };

  // Hardcoded defaults for the specific valves in this demo
  private entities = {
    pump: 'switch.irrigation_pump',
    valve_micro: 'switch.irrigation_valve_micro',
    valve_drip: 'switch.irrigation_valve_drip',
    valve_sprinkler: 'switch.irrigation_valve_sprinkler'
  };

  updateSettings(newSettings: Partial<HASettings>) {
    this.settings = { ...this.settings, ...newSettings };
    // If user updates entityId in settings, we assume it updates the pump for now
    if (newSettings.entityId) {
      this.entities.pump = newSettings.entityId;
    }
  }

  getSettings() {
    return this.settings;
  }

  async callService(domain: string, service: string, serviceData: Record<string, any> = {}) {
    if (!this.settings.token || !this.settings.url) {
      // access token might be missing in simulation mode, which is fine
      return;
    }

    const apiUrl = `${this.settings.url}/api/services/${domain}/${service}`;
    
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.settings.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...serviceData
        })
      });

      if (!response.ok) {
        // silent fail in demo if not configured perfectly
        console.warn(`HA API Error: ${response.statusText}`);
      } else {
        console.log(`[HA] Service called: ${domain}.${service}`, serviceData);
      }
    } catch (error) {
      console.warn("[HA] Connection Failed:", error);
    }
  }

  // --- Granular Controls ---

  async setPump(state: boolean) {
     console.log(`[HA] Pump ${state ? 'ON' : 'OFF'}`);
     await this.callService('switch', state ? 'turn_on' : 'turn_off', { entity_id: this.entities.pump });
  }

  async setValve(valve: ValveType, state: boolean) {
     console.log(`[HA] Valve ${valve} ${state ? 'ON' : 'OFF'}`);
     const valveId = this.entities[`valve_${valve}` as keyof typeof this.entities];
     await this.callService('switch', state ? 'turn_on' : 'turn_off', { entity_id: valveId });
  }

  async stopAll() {
    console.log(`[HA] STOP ALL`);
    // Turn off everything
    await this.callService('switch', 'turn_off', { entity_id: this.entities.pump });
    await this.callService('switch', 'turn_off', { entity_id: this.entities.valve_micro });
    await this.callService('switch', 'turn_off', { entity_id: this.entities.valve_drip });
    await this.callService('switch', 'turn_off', { entity_id: this.entities.valve_sprinkler });
  }
  
  // Backward compatibility alias for general start
  async turnOnIrrigation() {
      await this.setPump(true);
      await this.setValve('drip', true);
  }
  
  async turnOffIrrigation() {
      await this.stopAll();
  }
}

export const haService = new HomeAssistantService();