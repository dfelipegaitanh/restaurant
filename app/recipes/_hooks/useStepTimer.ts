'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { playOrderChime, unlockAudioContext } from '@/lib/utils/audio';

export interface StepTimerState {
  activeStepNumber: number | null;
  remainingSeconds: number;
  initialSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
}

/**
 * Single active countdown timer for recipe steps.
 * Uses the existing Web Audio API chime when a step hits 0.
 */
export function useStepTimer() {
  const [state, setState] = useState<StepTimerState>({
    activeStepNumber: null,
    remainingSeconds: 0,
    initialSeconds: 0,
    isRunning: false,
    isFinished: false,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!state.isRunning) {
      clearTick();
      return;
    }

    intervalRef.current = setInterval(() => {
      setState((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.remainingSeconds <= 1) {
          clearTick();
          playOrderChime();
          return {
            ...prev,
            remainingSeconds: 0,
            isRunning: false,
            isFinished: true,
          };
        }
        return {
          ...prev,
          remainingSeconds: prev.remainingSeconds - 1,
        };
      });
    }, 1000);

    return clearTick;
  }, [state.isRunning, clearTick]);

  const startTimer = useCallback(
    (stepNumber: number, totalSeconds: number) => {
      if (totalSeconds <= 0) return;
      unlockAudioContext().catch(() => {});
      clearTick();
      setState({
        activeStepNumber: stepNumber,
        remainingSeconds: totalSeconds,
        initialSeconds: totalSeconds,
        isRunning: true,
        isFinished: false,
      });
    },
    [clearTick]
  );

  const pauseTimer = useCallback(() => {
    clearTick();
    setState((prev) => ({
      ...prev,
      isRunning: false,
    }));
  }, [clearTick]);

  const resumeTimer = useCallback(() => {
    unlockAudioContext().catch(() => {});
    setState((prev) => {
      if (prev.activeStepNumber === null || prev.remainingSeconds <= 0) return prev;
      return {
        ...prev,
        isRunning: true,
        isFinished: false,
      };
    });
  }, []);

  const resetTimer = useCallback(() => {
    clearTick();
    setState({
      activeStepNumber: null,
      remainingSeconds: 0,
      initialSeconds: 0,
      isRunning: false,
      isFinished: false,
    });
  }, [clearTick]);

  return {
    ...state,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
  };
}
