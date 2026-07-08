import { useAppStore } from "../store/useAppStore";

function statusLabel(status: string, isTakingLonger: boolean, lastError: string | null): string {
  if (status === "paused" && lastError) return "Error";
  if (status === "running") return isTakingLonger ? "Taking longer than usual…" : "Generating";
  if (status === "paused") return "Paused";
  return "Idle";
}

export default function NavBar() {
  const loop = useAppStore((s) => s.loop);
  const label = statusLabel(loop.status, loop.isTakingLonger, loop.lastError);

  return (
    <header className="flex h-[72px] items-center justify-between border-b border-border bg-neutral px-lg">
      <span className="font-display text-[1.15rem] tracking-[0.05em]" style={{ fontVariant: "small-caps" }}>
        Local AI Image Explorer
      </span>
      <div className="flex items-center gap-2xs text-[0.875rem] font-semibold uppercase tracking-[0.1em] text-secondary">
        <span className="h-2 w-2 rounded-full bg-primary" />
        <span>{label}</span>
      </div>
    </header>
  );
}
