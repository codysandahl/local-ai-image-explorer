import type { GeneratedImage } from "../types";

export function formatEyebrow(image: GeneratedImage, index: number): string {
  return `Image ${index + 1} · ${image.model} · ${image.width}×${image.height} · seed ${image.seed} · ${image.creativity_level}`;
}
