import {useCallback, useEffect, useState} from 'react';
import {APP_LOGO_URL, PAGE_THEMES} from '../data/baqarah';

const OFFLINE_ASSETS_CACHE = 'baqarah-offline-assets-v1';

const CORE_OFFLINE_URLS: string[] = Array.from(
  new Set([
    '/',
    '/index.html',
    '/favicon.png',
    '/apple-touch-icon.png',
    '/fonts/UthmanicHafs1Ver18.woff2',
    '/fonts/UthmanicHafs1Ver18.ttf',
    '/fonts/Amiri-Regular.ttf',
    '/fonts/Amiri-Bold.ttf',
    '/fonts/ArefRuqaa-Bold.ttf',
    '/fonts/thmanyah-sans-Regular.woff2',
    '/fonts/thmanyah-sans-Medium.woff2',
    '/fonts/thmanyah-sans-Bold.woff2',
    APP_LOGO_URL,
    ...Object.values(PAGE_THEMES).map((p) => p.light.bgImage),
  ])
);

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isOfflineReady, setIsOfflineReady] = useState<boolean>(false);
  const [isPreparingOffline, setIsPreparingOffline] = useState<boolean>(false);

  const checkOfflineReadiness = useCallback(async () => {
    if (typeof window === 'undefined') return false;
    try {
      const hasSW =
        'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller);
      let hasManualCache = false;
      if ('caches' in window) {
        const cache = await window.caches.open(OFFLINE_ASSETS_CACHE);
        const match = await cache.match(CORE_OFFLINE_URLS[0]);
        const fontMatch = await cache.match('/fonts/UthmanicHafs1Ver18.woff2');
        hasManualCache = Boolean(match && fontMatch);

        if (!hasManualCache) {
          const keys = await window.caches.keys();
          const workboxKey = keys.find((k) => k.startsWith('workbox-precache'));
          if (workboxKey) {
            const wbCache = await window.caches.open(workboxKey);
            const wbKeys = await wbCache.keys();
            hasManualCache = wbKeys.length > 0;
          }
        }
      }
      const ready = hasSW || hasManualCache;
      setIsOfflineReady(ready);
      return ready;
    } catch {
      return false;
    }
  }, []);

  const prepareOfflinePackage = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('caches' in window)) return false;
    setIsPreparingOffline(true);
    try {
      const cache = await window.caches.open(OFFLINE_ASSETS_CACHE);
      await Promise.all(
        CORE_OFFLINE_URLS.map(async (url) => {
          try {
            const existing = await cache.match(url);
            if (existing) return;
            const resp = await fetch(url, {cache: 'no-cache'});
            if (resp.ok) {
              await cache.put(url, resp);
            }
          } catch {
            // Ignore individual fetch errors when offline
          }
        })
      );

      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready.catch(() => undefined);
      }
      if (navigator.storage?.persist) {
        await navigator.storage.persist().catch(() => false);
      }

      const ready = await checkOfflineReadiness();
      setIsOfflineReady(ready);
      return ready;
    } catch {
      return false;
    } finally {
      setIsPreparingOffline(false);
    }
  }, [checkOfflineReadiness]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    void checkOfflineReadiness();

    if ('serviceWorker' in navigator) {
      const handleControllerChange = () => {
        void checkOfflineReadiness();
      };
      navigator.serviceWorker.addEventListener(
        'controllerchange',
        handleControllerChange
      );
      void navigator.serviceWorker.ready.then(() => {
        void checkOfflineReadiness();
      });
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        navigator.serviceWorker.removeEventListener(
          'controllerchange',
          handleControllerChange
        );
      };
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkOfflineReadiness]);

  return {
    isOnline,
    isOfflineReady,
    isPreparingOffline,
    prepareOfflinePackage,
  };
}
