import { create } from "zustand";

import type { CreativityLevel, GeneratedImage } from "../types";

const MAX_IMAGES = 200;
const MAX_CONSECUTIVE_FAILURES = 3;

export type LoopStatus = "idle" | "running" | "paused";

interface LoopState {
  status: LoopStatus;
  isRequestInFlight: boolean;
  requestStartedAt: number | null;
  isTakingLonger: boolean;
  lastError: string | null;
  consecutiveFailureCount: number;
}

interface LightboxState {
  isOpen: boolean;
  activeImageId: string | null;
}

interface AppState {
  basePrompt: string;
  remixPhrasesRaw: string;

  textModels: string[];
  imageModels: string[];
  modelsLoading: boolean;
  modelsError: string | null;

  textModel: string;
  imageModel: string;
  creativityLevel: CreativityLevel;

  width: number;
  height: number;
  seedInput: string;

  loop: LoopState;
  images: GeneratedImage[];
  lightbox: LightboxState;

  setBasePrompt: (value: string) => void;
  setRemixPhrasesRaw: (value: string) => void;
  setTextModel: (value: string) => void;
  setImageModel: (value: string) => void;
  setCreativityLevel: (value: CreativityLevel) => void;
  setWidth: (value: number) => void;
  setHeight: (value: number) => void;
  setSeedInput: (value: string) => void;

  setModelsLoaded: (textModels: string[], imageModels: string[]) => void;
  setModelsLoading: (loading: boolean) => void;
  setModelsError: (message: string | null) => void;

  play: () => void;
  pause: () => void;

  openLightbox: (imageId: string) => void;
  closeLightbox: () => void;

  promoteImageToBasePrompt: (imageId: string) => void;

  pushGeneratedImage: (image: GeneratedImage) => void;
  setRequestInFlight: (inFlight: boolean, startedAt?: number | null) => void;
  setTakingLonger: (takingLonger: boolean) => void;
  reportGenerationError: (message: string) => void;
  clearError: () => void;

  remixPhrases: () => string[];
}

export const useAppStore = create<AppState>((set, get) => ({
  basePrompt: "a lighthouse at dusk, oil painting",
  remixPhrasesRaw: "dramatic clouds\ngolden hour\nstorm approaching",

  textModels: [],
  imageModels: [],
  modelsLoading: false,
  modelsError: null,

  textModel: "",
  imageModel: "",
  creativityLevel: "normal",

  width: 512,
  height: 512,
  seedInput: "",

  loop: {
    status: "idle",
    isRequestInFlight: false,
    requestStartedAt: null,
    isTakingLonger: false,
    lastError: null,
    consecutiveFailureCount: 0,
  },
  images: [],
  lightbox: { isOpen: false, activeImageId: null },

  setBasePrompt: (value) => set({ basePrompt: value }),
  setRemixPhrasesRaw: (value) => set({ remixPhrasesRaw: value }),
  setTextModel: (value) => set({ textModel: value }),
  setImageModel: (value) => set({ imageModel: value }),
  setCreativityLevel: (value) => set({ creativityLevel: value }),
  setWidth: (value) => set({ width: value }),
  setHeight: (value) => set({ height: value }),
  setSeedInput: (value) => set({ seedInput: value }),

  setModelsLoaded: (textModels, imageModels) =>
    set((state) => ({
      textModels,
      imageModels,
      textModel: state.textModel || textModels[0] || "",
      imageModel: state.imageModel || imageModels[0] || "",
    })),
  setModelsLoading: (loading) => set({ modelsLoading: loading }),
  setModelsError: (message) => set({ modelsError: message }),

  play: () =>
    set((state) => ({
      loop: { ...state.loop, status: "running", lastError: null, consecutiveFailureCount: 0 },
    })),
  pause: () => set((state) => ({ loop: { ...state.loop, status: "paused" } })),

  openLightbox: (imageId) =>
    set((state) => ({
      lightbox: { isOpen: true, activeImageId: imageId },
      loop: state.loop.status === "running" ? { ...state.loop, status: "paused" } : state.loop,
    })),
  closeLightbox: () => set({ lightbox: { isOpen: false, activeImageId: null } }),

  promoteImageToBasePrompt: (imageId) => {
    const image = get().images.find((img) => img.id === imageId);
    if (image) set({ basePrompt: image.prompt });
  },

  pushGeneratedImage: (image) =>
    set((state) => ({
      images: [image, ...state.images].slice(0, MAX_IMAGES),
      loop: {
        ...state.loop,
        isTakingLonger: false,
        lastError: null,
        consecutiveFailureCount: 0,
      },
    })),
  setRequestInFlight: (inFlight, startedAt = null) =>
    set((state) => ({
      loop: { ...state.loop, isRequestInFlight: inFlight, requestStartedAt: inFlight ? startedAt : null },
    })),
  setTakingLonger: (takingLonger) => set((state) => ({ loop: { ...state.loop, isTakingLonger: takingLonger } })),
  reportGenerationError: (message) =>
    set((state) => {
      const consecutiveFailureCount = state.loop.consecutiveFailureCount + 1;
      const shouldAutoPause = consecutiveFailureCount >= MAX_CONSECUTIVE_FAILURES;
      return {
        loop: {
          ...state.loop,
          lastError: message,
          consecutiveFailureCount,
          status: shouldAutoPause ? "paused" : state.loop.status,
          isTakingLonger: false,
        },
      };
    }),
  clearError: () => set((state) => ({ loop: { ...state.loop, lastError: null } })),

  remixPhrases: () =>
    get()
      .remixPhrasesRaw.split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
}));
