import { useState } from "react";

import { embedPngMetadata } from "../lib/pngMetadata";
import { useAppStore } from "../store/useAppStore";

export default function Lightbox() {
  const lightbox = useAppStore((s) => s.lightbox);
  const images = useAppStore((s) => s.images);
  const closeLightbox = useAppStore((s) => s.closeLightbox);
  const promoteImageToBasePrompt = useAppStore((s) => s.promoteImageToBasePrompt);
  const [downloading, setDownloading] = useState(false);

  if (!lightbox.isOpen) return null;

  const image = images.find((img) => img.id === lightbox.activeImageId);
  if (!image) return null;

  async function handleDownload() {
    setDownloading(true);
    try {
      const blob = await embedPngMetadata(image!.image_base64, image!.mime_type, {
        Prompt: image!.prompt,
        Model: image!.model,
        TextModel: image!.text_model,
        Seed: String(image!.seed),
        CreativityLevel: image!.creativity_level,
        Width: String(image!.width),
        Height: String(image!.height),
        GeneratedAt: image!.created_at,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `explorer_${image!.seed}_${Date.now()}.png`;
      anchor.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/[90%] p-lg"
      onClick={closeLightbox}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[min(1100px,95vw)] flex-col gap-md bg-neutral p-lg md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden bg-surface">
          <img
            src={`data:${image.mime_type};base64,${image.image_base64}`}
            alt={image.prompt}
            className="max-h-[80vh] max-w-full object-contain"
          />
        </div>
        <div className="flex w-full flex-none flex-col gap-sm overflow-y-auto md:w-[300px]">
          <dl className="flex flex-col gap-2xs text-[0.9rem]">
            <MetaRow label="Model" value={image.model} />
            <MetaRow label="Text Model" value={image.text_model} />
            <MetaRow label="Size" value={`${image.width}×${image.height}`} />
            <MetaRow label="Seed" value={String(image.seed)} />
            <MetaRow label="Creativity" value={image.creativity_level} />
            <MetaRow label="Prompt" value={image.prompt} />
          </dl>
          <div className="mt-auto flex flex-col gap-sm pt-sm">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => promoteImageToBasePrompt(image.id)}
            >
              Use as Base Prompt
            </button>
            <button type="button" className="btn-ghost" onClick={handleDownload} disabled={downloading}>
              {downloading ? "Preparing…" : "Download"}
            </button>
            <button type="button" className="btn-ghost" onClick={closeLightbox}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.8rem] uppercase tracking-[0.04em] text-tertiary">{label}</dt>
      <dd className="break-words text-secondary">{value}</dd>
    </div>
  );
}
