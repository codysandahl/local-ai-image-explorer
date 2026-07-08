import type { MouseEvent } from "react";

import { formatEyebrow } from "../lib/format";
import { useAppStore } from "../store/useAppStore";
import type { GeneratedImage } from "../types";

interface ImageCardProps {
  image: GeneratedImage;
  index: number;
}

export default function ImageCard({ image, index }: ImageCardProps) {
  const openLightbox = useAppStore((s) => s.openLightbox);
  const promoteImageToBasePrompt = useAppStore((s) => s.promoteImageToBasePrompt);

  function handlePromoteClick(e: MouseEvent) {
    e.stopPropagation();
    promoteImageToBasePrompt(image.id);
  }

  return (
    <div className="bg-neutral text-primary">
      <div
        className="group relative aspect-square cursor-pointer overflow-hidden bg-surface"
        onClick={() => openLightbox(image.id)}
      >
        <img
          src={`data:${image.mime_type};base64,${image.image_base64}`}
          alt={image.prompt}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-primary/[70%] p-sm opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <button
            type="button"
            onClick={handlePromoteClick}
            className="pointer-events-auto border border-neutral px-sm py-2xs text-center font-body text-[0.875rem] font-semibold uppercase tracking-[0.1em] text-neutral"
          >
            Use as Base Prompt
          </button>
        </div>
      </div>
      <div className="mt-sm text-[0.8rem] tracking-[0.04em] text-tertiary">{formatEyebrow(image, index)}</div>
      <div className="mt-3xs line-clamp-2 text-[0.9rem] leading-[1.6] text-secondary">{image.prompt}</div>
    </div>
  );
}
