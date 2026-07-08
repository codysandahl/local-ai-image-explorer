import type { ChangeEvent } from "react";

import { useAppStore } from "../store/useAppStore";
import type { CreativityLevel } from "../types";

const fieldLabelClass = "mb-2xs block text-[0.875rem] font-semibold uppercase tracking-[0.1em] text-secondary";
const inputClass =
  "w-full border border-border bg-neutral px-xs py-xs font-body text-base text-primary focus:border-primary focus:outline-none";

export default function ControlPanel() {
  const basePrompt = useAppStore((s) => s.basePrompt);
  const setBasePrompt = useAppStore((s) => s.setBasePrompt);
  const remixPhrasesRaw = useAppStore((s) => s.remixPhrasesRaw);
  const setRemixPhrasesRaw = useAppStore((s) => s.setRemixPhrasesRaw);

  const textModels = useAppStore((s) => s.textModels);
  const imageModels = useAppStore((s) => s.imageModels);
  const modelsError = useAppStore((s) => s.modelsError);
  const textModel = useAppStore((s) => s.textModel);
  const imageModel = useAppStore((s) => s.imageModel);
  const setTextModel = useAppStore((s) => s.setTextModel);
  const setImageModel = useAppStore((s) => s.setImageModel);

  const creativityLevel = useAppStore((s) => s.creativityLevel);
  const setCreativityLevel = useAppStore((s) => s.setCreativityLevel);

  const width = useAppStore((s) => s.width);
  const height = useAppStore((s) => s.height);
  const setWidth = useAppStore((s) => s.setWidth);
  const setHeight = useAppStore((s) => s.setHeight);

  const seedInput = useAppStore((s) => s.seedInput);
  const setSeedInput = useAppStore((s) => s.setSeedInput);

  const loop = useAppStore((s) => s.loop);
  const play = useAppStore((s) => s.play);
  const pause = useAppStore((s) => s.pause);

  const canUseSelects = !modelsError;

  return (
    <aside className="w-full flex-none bg-neutral p-lg md:w-[300px]">
      <h2 className="mb-md font-display text-[1.35rem] font-bold tracking-[-0.05em]">Controls</h2>

      <div className="mb-md">
        <label className={fieldLabelClass} htmlFor="text-model">
          Text Model
        </label>
        {canUseSelects ? (
          <select
            id="text-model"
            className={inputClass}
            value={textModel}
            onChange={(e) => setTextModel(e.target.value)}
          >
            {textModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="text-model"
            className={inputClass}
            value={textModel}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setTextModel(e.target.value)}
          />
        )}
      </div>

      <div className="mb-md">
        <label className={fieldLabelClass} htmlFor="image-model">
          Image Model
        </label>
        {canUseSelects ? (
          <select
            id="image-model"
            className={inputClass}
            value={imageModel}
            onChange={(e) => setImageModel(e.target.value)}
          >
            {imageModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="image-model"
            className={inputClass}
            value={imageModel}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setImageModel(e.target.value)}
          />
        )}
      </div>

      {modelsError && (
        <p className="mb-md text-[0.8rem] tracking-[0.04em] text-tertiary">
          Could not load models from provider — enter model ids manually.
        </p>
      )}

      <div className="mb-md">
        <label className={fieldLabelClass} htmlFor="base-prompt">
          Base Prompt
        </label>
        <textarea
          id="base-prompt"
          className={`${inputClass} min-h-[72px] resize-y leading-[1.65]`}
          value={basePrompt}
          onChange={(e) => setBasePrompt(e.target.value)}
        />
      </div>

      <div className="mb-md">
        <label className={fieldLabelClass} htmlFor="remix-phrases">
          Remix Phrases
        </label>
        <textarea
          id="remix-phrases"
          className={`${inputClass} min-h-[72px] resize-y leading-[1.65]`}
          value={remixPhrasesRaw}
          onChange={(e) => setRemixPhrasesRaw(e.target.value)}
          placeholder="one phrase per line"
        />
        <div className="mt-3xs text-[0.8rem] tracking-[0.04em] text-tertiary">
          One per line — mixed into each new generation
        </div>
      </div>

      <div className="mb-md">
        <label className={fieldLabelClass} htmlFor="creativity-level">
          Creativity
        </label>
        <select
          id="creativity-level"
          className={inputClass}
          value={creativityLevel}
          onChange={(e) => setCreativityLevel(e.target.value as CreativityLevel)}
        >
          <option value="mild">Mild</option>
          <option value="normal">Normal</option>
          <option value="wild">Wild</option>
        </select>
        <div className="mt-3xs text-[0.8rem] tracking-[0.04em] text-tertiary">
          How far the text model reinterprets your base prompt and remix phrases
        </div>
      </div>

      <hr className="my-lg border-border" />

      <div className="mb-md flex gap-sm">
        <div className="flex-1">
          <label className={fieldLabelClass} htmlFor="width">
            Width
          </label>
          <input
            id="width"
            type="number"
            step={64}
            className={inputClass}
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
          />
        </div>
        <div className="flex-1">
          <label className={fieldLabelClass} htmlFor="height">
            Height
          </label>
          <input
            id="height"
            type="number"
            step={64}
            className={inputClass}
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="mb-md">
        <label className={fieldLabelClass} htmlFor="seed">
          Seed
        </label>
        <input
          id="seed"
          type="text"
          placeholder="random"
          className={inputClass}
          value={seedInput}
          onChange={(e) => setSeedInput(e.target.value)}
        />
      </div>

      <hr className="my-lg border-border" />

      {loop.lastError && (
        <p className="mb-sm text-[0.8rem] tracking-[0.04em] text-secondary">{loop.lastError}</p>
      )}

      <div className="flex gap-sm">
        <button
          type="button"
          className={`btn-ghost flex-1 ${loop.status === "paused" || loop.status === "idle" ? "is-active" : ""}`}
          onClick={pause}
        >
          Pause
        </button>
        <button
          type="button"
          className={`btn-ghost flex-1 ${loop.status === "running" ? "is-active" : ""}`}
          onClick={play}
          disabled={!textModel || !imageModel}
        >
          Play
        </button>
      </div>
    </aside>
  );
}
