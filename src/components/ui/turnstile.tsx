'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface TurnstileProps {
  onSuccess: (token: string) => void;
  onError?: () => void;
  onExpire?: () => void;
}

/**
 * Cloudflare Turnstile component that prevents multiple script loading issues.
 * This component handles the Turnstile script loading globally and manages
 * widget lifecycle properly to avoid "Turnstile already loaded" errors.
 */

// Global flag to track if Turnstile script is loaded
let turnstileScriptLoaded = false;
let turnstileScriptLoading = false;

export default function Turnstile({ onSuccess, onError, onExpire }: TurnstileProps) {
  const turnstileRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const widgetIdRef = useRef<string | null>(null);
  const isInitializing = useRef(false);
  const isMounted = useRef(true);
  
  // Store callbacks in refs to avoid dependency issues
  const callbacksRef = useRef({ onSuccess, onError, onExpire });
  
  // Update callbacks ref when props change
  useEffect(() => {
    callbacksRef.current = { onSuccess, onError, onExpire };
  }, [onSuccess, onError, onExpire]);

  // Stable callback functions that use the ref
  const stableOnSuccess = useCallback((token: string) => {
    callbacksRef.current.onSuccess(token);
  }, []);

  const stableOnError = useCallback(() => {
    callbacksRef.current.onError?.();
  }, []);

  const stableOnExpire = useCallback(() => {
    callbacksRef.current.onExpire?.();
  }, []);

  // Reset function that can be called externally
  const reset = useCallback(() => {
    if (widgetIdRef.current && (window as any).turnstile) {
      try {
        (window as any).turnstile.reset(widgetIdRef.current);
      } catch (e) {
        console.warn('Failed to reset Turnstile widget:', e);
      }
    }
  }, []);

  useEffect(() => {
    const loadTurnstileScript = () => {
      return new Promise<void>((resolve, reject) => {
        // If already loaded, resolve immediately
        if (turnstileScriptLoaded && (window as any).turnstile) {
          resolve();
          return;
        }

        // Check if script already exists in DOM
        const existingScript = document.querySelector('script[src*="turnstile"]');
        if (existingScript && (window as any).turnstile) {
          turnstileScriptLoaded = true;
          resolve();
          return;
        }

        // If currently loading, wait for it
        if (turnstileScriptLoading) {
          const checkLoaded = () => {
            if (turnstileScriptLoaded && (window as any).turnstile) {
              resolve();
            } else {
              setTimeout(checkLoaded, 100);
            }
          };
          checkLoaded();
          return;
        }

        // Start loading
        turnstileScriptLoading = true;

        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
        script.async = true;
        script.defer = true;

        script.onload = () => {
          turnstileScriptLoaded = true;
          turnstileScriptLoading = false;
          resolve();
        };

        script.onerror = () => {
          turnstileScriptLoading = false;
          console.error('Failed to load Turnstile script');
          reject(new Error('Failed to load Turnstile script'));
        };

        document.head.appendChild(script);
      });
    };

    const initializeTurnstile = async () => {
      // Prevent multiple simultaneous initializations
      if (isInitializing.current) {
        return;
      }
      
      isInitializing.current = true;
      
      try {
        await loadTurnstileScript();
        
        if (turnstileRef.current && (window as any).turnstile && !widgetIdRef.current) {
          // Check if sitekey is available
          const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
          if (!sitekey) {
            console.error('NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set');
            stableOnError();
            return;
          }

          // Render new widget
          widgetIdRef.current = (window as any).turnstile.render(turnstileRef.current, {
            sitekey,
            callback: stableOnSuccess,
            'error-callback': stableOnError,
            'expired-callback': stableOnExpire,
          });

          if (isMounted.current) {
            setIsReady(true);
          }
        }
      } catch (error) {
        console.error('Failed to initialize Turnstile:', error);
        stableOnError();
      } finally {
        isInitializing.current = false;
      }
    };

    // Only initialize if we don't already have a widget
    if (!widgetIdRef.current) {
      initializeTurnstile();
    }

    // Cleanup function
    return () => {
      isMounted.current = false;
      if (widgetIdRef.current && (window as any).turnstile) {
        try {
          (window as any).turnstile.remove(widgetIdRef.current);
        } catch (e) {
          // Ignore errors when removing
        }
        widgetIdRef.current = null;
        isInitializing.current = false;
      }
    };
  }, []); // Empty dependency array to prevent re-initialization

  return (
    <div className="flex justify-center">
      <div ref={turnstileRef} />
      {!isReady && (
        <div className="w-[300px] h-[65px] bg-gray-100 rounded flex items-center justify-center">
          <div className="text-sm text-gray-500">Loading security check...</div>
        </div>
      )}
    </div>
  );
}