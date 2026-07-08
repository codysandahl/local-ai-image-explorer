import { useEffect, useRef } from "react";

import { ApiError, generateOnce } from "../api/client";
import { useAppStore } from "../store/useAppStore";

const MIN_SPACING_MS = 300;
const TAKING_LONGER_THRESHOLD_MS = 8000;

export function useGenerationLoop(): void {
  const nextTickTimeoutRef = useRef<number | null>(null);
  const takingLongerTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    async function tick() {
      const state = useAppStore.getState();
      if (state.loop.status !== "running" || state.loop.isRequestInFlight) return;

      const controller = new AbortController();
      const startedAt = Date.now();
      state.setRequestInFlight(true, startedAt);

      takingLongerTimeoutRef.current = window.setTimeout(() => {
        useAppStore.getState().setTakingLonger(true);
      }, TAKING_LONGER_THRESHOLD_MS);

      try {
        const current = useAppStore.getState();
        const seedInput = current.seedInput.trim();
        const image = await generateOnce(
          {
            base_prompt: current.basePrompt,
            remix_phrases: current.remixPhrases(),
            text_model: current.textModel,
            image_model: current.imageModel,
            width: current.width,
            height: current.height,
            seed: seedInput === "" ? null : Number(seedInput),
            creativity_level: current.creativityLevel,
          },
          controller.signal
        );
        useAppStore.getState().pushGeneratedImage(image);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Generation failed unexpectedly.";
        useAppStore.getState().reportGenerationError(message);
      } finally {
        if (takingLongerTimeoutRef.current !== null) {
          window.clearTimeout(takingLongerTimeoutRef.current);
          takingLongerTimeoutRef.current = null;
        }
        useAppStore.getState().setRequestInFlight(false);
        if (useAppStore.getState().loop.status === "running") {
          nextTickTimeoutRef.current = window.setTimeout(tick, MIN_SPACING_MS);
        }
      }
    }

    const unsubscribe = useAppStore.subscribe((state, prevState) => {
      const justStartedRunning = state.loop.status === "running" && prevState.loop.status !== "running";
      if (justStartedRunning && !state.loop.isRequestInFlight) {
        tick();
      }
    });

    return () => {
      unsubscribe();
      if (nextTickTimeoutRef.current !== null) window.clearTimeout(nextTickTimeoutRef.current);
      if (takingLongerTimeoutRef.current !== null) window.clearTimeout(takingLongerTimeoutRef.current);
    };
  }, []);
}
