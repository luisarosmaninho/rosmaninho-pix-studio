import { useCallback, useEffect, useRef, useState } from "react";

type SceneDurations = Record<string, number>;

export function useVideoPlayer({ durations }: { durations: SceneDurations }) {
  const keys = Object.keys(durations);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const isFirstPass = useRef(true);
  const hasStarted = useRef(false);

  // Movimento reduzido: começa em pausa, quem vê decide quando avançar.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      if (typeof window !== "undefined" && typeof (window as any).startRecording === "function") {
        (window as any).startRecording();
      }
    }
    if (paused) return;

    const key = keys[currentSceneIndex];
    const duration = durations[key];

    const timer = setTimeout(() => {
      const nextIndex = currentSceneIndex + 1;
      if (nextIndex >= keys.length) {
        if (isFirstPass.current) {
          isFirstPass.current = false;
          if (typeof window !== "undefined" && typeof (window as any).stopRecording === "function") {
            (window as any).stopRecording();
          }
        }
        setCurrentSceneIndex(0);
      } else {
        setCurrentSceneIndex(nextIndex);
      }
    }, duration);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSceneIndex, paused]);

  const togglePaused = useCallback(() => setPaused((p) => !p), []);
  const restart = useCallback(() => {
    setCurrentSceneIndex(0);
    setPaused(false);
  }, []);

  return { currentScene: currentSceneIndex, paused, togglePaused, restart };
}
