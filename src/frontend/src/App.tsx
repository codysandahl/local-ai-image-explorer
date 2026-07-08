import { useEffect } from "react";

import { getModels } from "./api/client";
import ControlPanel from "./components/ControlPanel";
import ExplorationsGrid from "./components/ExplorationsGrid";
import Lightbox from "./components/Lightbox";
import NavBar from "./components/NavBar";
import { useGenerationLoop } from "./hooks/useGenerationLoop";
import { useAppStore } from "./store/useAppStore";

const FALLBACK_TEXT_MODELS = ["gpt-4o-mini"];
const FALLBACK_IMAGE_MODELS = ["dall-e-3"];

export default function App() {
  useGenerationLoop();

  const setModelsLoaded = useAppStore((s) => s.setModelsLoaded);
  const setModelsLoading = useAppStore((s) => s.setModelsLoading);
  const setModelsError = useAppStore((s) => s.setModelsError);

  useEffect(() => {
    let cancelled = false;
    async function loadModels() {
      setModelsLoading(true);
      try {
        const response = await getModels();
        if (cancelled) return;
        setModelsLoaded(
          response.suggested_text_model_ids.length ? response.suggested_text_model_ids : response.models,
          response.suggested_image_model_ids.length ? response.suggested_image_model_ids : response.models
        );
        setModelsError(null);
      } catch (err) {
        if (cancelled) return;
        setModelsLoaded(FALLBACK_TEXT_MODELS, FALLBACK_IMAGE_MODELS);
        setModelsError(err instanceof Error ? err.message : "Failed to load models from provider.");
      } finally {
        if (!cancelled) setModelsLoading(false);
      }
    }
    loadModels();
    return () => {
      cancelled = true;
    };
  }, [setModelsLoaded, setModelsLoading, setModelsError]);

  return (
    <div className="min-h-screen">
      <NavBar />
      <div className="mx-auto flex max-w-[1400px] items-start gap-lg p-lg md:flex-row flex-col">
        <ControlPanel />
        <ExplorationsGrid />
      </div>
      <Lightbox />
    </div>
  );
}
