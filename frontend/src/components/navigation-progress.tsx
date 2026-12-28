"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

interface NavigationProgressContextValue {
  startNavigation: () => void;
}

const NavigationProgressContext = React.createContext<NavigationProgressContextValue>({
  startNavigation: () => {},
});

export function useNavigationProgress() {
  return React.useContext(NavigationProgressContext);
}

export function NavigationProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [visible, setVisible] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const trickleRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = React.useCallback(() => {
    if (trickleRef.current) {
      clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current);
      hideRef.current = null;
    }
  }, []);

  const startNavigation = React.useCallback(() => {
    clearTimers();
    setVisible(true);
    setProgress(12);

    trickleRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 85) return prev;
        const step = Math.max(1, (85 - prev) * 0.18);
        return Math.min(85, prev + step);
      });
    }, 150);
  }, [clearTimers]);

  // Complete and fade out when pathname changes
  React.useEffect(() => {
    if (!visible) return;
    clearTimers();
    setProgress(100);
    hideRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 250);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  return (
    <NavigationProgressContext.Provider value={{ startNavigation }}>
      {visible && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 z-50 h-[2px] w-full pointer-events-none"
        >
          <div
            className="h-full bg-[var(--accent)] transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {children}
    </NavigationProgressContext.Provider>
  );
}
