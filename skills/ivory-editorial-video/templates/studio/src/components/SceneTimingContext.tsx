import React, { createContext, useContext } from 'react';
import { useVideoConfig } from 'remotion';

interface SceneTimingValue {
  startSec: number;
  endSec: number;
}

const SceneTimingContext = createContext<SceneTimingValue>({
  startSec: 0,
  endSec: 10,
});

export const SceneTimingProvider: React.FC<{
  startSec: number;
  endSec: number;
  children: React.ReactNode;
}> = ({ startSec, endSec, children }) => (
  <SceneTimingContext.Provider value={{ startSec, endSec }}>
    {children}
  </SceneTimingContext.Provider>
);

export const useSceneTiming = () => useContext(SceneTimingContext);

/**
 * Resolve an absolute episode timestamp (seconds) into a scene-local frame index.
 * Falls back cleanly when no trigger timestamp is specified.
 */
export function useCueFrame(triggerSec: number | undefined, fallbackFrame: number): number {
  const { fps } = useVideoConfig();
  const { startSec } = useSceneTiming();
  if (triggerSec === undefined || Number.isNaN(triggerSec)) {
    return fallbackFrame;
  }
  return Math.max(0, Math.round((triggerSec - startSec) * fps));
}

export function cueSecToFrame(
  triggerSec: number | undefined,
  sceneStartSec: number,
  fps: number,
  fallbackFrame: number,
): number {
  if (triggerSec === undefined || Number.isNaN(triggerSec)) {
    return fallbackFrame;
  }
  return Math.max(0, Math.round((triggerSec - sceneStartSec) * fps));
}
