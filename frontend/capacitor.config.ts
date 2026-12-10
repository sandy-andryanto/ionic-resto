import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.resto',
  appName: 'Resto',
  webDir: 'dist',
  // Lets the app call a plain-http backend (dev / LAN). Serve the API over HTTPS in production and remove these.
  server: { cleartext: true },
  android: { allowMixedContent: true }
};

export default config;
