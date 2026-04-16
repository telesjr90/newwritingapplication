import { useState, useEffect } from 'react';

interface FeatureSupport {
  webp: boolean;
  webgl: boolean;
  webWorkers: boolean;
  serviceWorker: boolean;
  webSocket: boolean;
  localStorage: boolean;
  indexedDB: boolean;
  webShare: boolean;
  webPush: boolean;
  touchEvents: boolean;
  geolocation: boolean;
}

interface FeatureDetectionOptions {
  onUnsupported?: (features: string[]) => void;
}

export const useFeatureDetection = (options: FeatureDetectionOptions = {}) => {
  const [features, setFeatures] = useState<FeatureSupport>({
    webp: false,
    webgl: false,
    webWorkers: false,
    serviceWorker: false,
    webSocket: false,
    localStorage: false,
    indexedDB: false,
    webShare: false,
    webPush: false,
    touchEvents: false,
    geolocation: false,
  });

  useEffect(() => {
    const detectFeatures = async () => {
      const unsupportedFeatures: string[] = [];

      // WebP Support
      const webp = await testWebP();
      if (!webp) {unsupportedFeatures.push('webp');}

      // WebGL Support
      const webgl = testWebGL();
      if (!webgl) {unsupportedFeatures.push('webgl');}

      // Web Workers
      const webWorkers = 'Worker' in window;
      if (!webWorkers) {unsupportedFeatures.push('webWorkers');}

      // Service Worker
      const serviceWorker = 'serviceWorker' in navigator;
      if (!serviceWorker) {unsupportedFeatures.push('serviceWorker');}

      // WebSocket
      const webSocket = 'WebSocket' in window;
      if (!webSocket) {unsupportedFeatures.push('webSocket');}

      // LocalStorage
      const localStorage = testLocalStorage();
      if (!localStorage) {unsupportedFeatures.push('localStorage');}

      // IndexedDB
      const indexedDB = 'indexedDB' in window;
      if (!indexedDB) {unsupportedFeatures.push('indexedDB');}

      // Web Share API
      const webShare = 'share' in navigator;
      if (!webShare) {unsupportedFeatures.push('webShare');}

      // Web Push API
      const webPush = 'PushManager' in window;
      if (!webPush) {unsupportedFeatures.push('webPush');}

      // Touch Events
      const touchEvents = 'ontouchstart' in window;
      if (!touchEvents) {unsupportedFeatures.push('touchEvents');}

      // Geolocation
      const geolocation = 'geolocation' in navigator;
      if (!geolocation) {unsupportedFeatures.push('geolocation');}

      setFeatures({
        webp,
        webgl,
        webWorkers,
        serviceWorker,
        webSocket,
        localStorage,
        indexedDB,
        webShare,
        webPush,
        touchEvents,
        geolocation,
      });

      if (unsupportedFeatures.length > 0 && options.onUnsupported) {
        options.onUnsupported(unsupportedFeatures);
      }
    };

    detectFeatures();
  }, [options.onUnsupported]);

  return features;
};

// Helper function to test WebP support
const testWebP = (): Promise<boolean> => {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==';
  });
};

// Helper function to test WebGL support
const testWebGL = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
};

// Helper function to test LocalStorage support
const testLocalStorage = (): boolean => {
  try {
    const test = '__test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}; 