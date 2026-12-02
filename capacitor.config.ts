import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.felp.aiminerfactory',
  appName: 'AI Miner Factory',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
