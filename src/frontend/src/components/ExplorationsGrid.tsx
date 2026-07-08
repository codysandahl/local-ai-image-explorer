import { useAppStore } from "../store/useAppStore";
import ImageCard from "./ImageCard";

export default function ExplorationsGrid() {
  const images = useAppStore((s) => s.images);

  return (
    <main className="min-w-0 flex-1">
      <h1 className="mb-md font-display text-[1.7rem] tracking-[-0.005em]">Explorations</h1>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-md gap-y-lg">
        {images.map((image, index) => (
          <ImageCard key={image.id} image={image} index={index} />
        ))}
      </div>
    </main>
  );
}
