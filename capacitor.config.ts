import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.resonanciacultural.mil640",
  appName: "1640",
  webDir: "dist",
  server: {
    // For local dev with hot-reload, comment out for production builds
    // url: "http://192.168.1.x:8080",
    // cleartext: true,
  },
  ios: {
    contentInset: "always", // Respect safe areas (notch, Dynamic Island)
    backgroundColor: "#000000",
    scrollEnabled: false,
  },
  android: {
    backgroundColor: "#000000",
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#000000",
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
