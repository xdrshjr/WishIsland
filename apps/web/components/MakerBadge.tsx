import { Bot, Hammer } from "lucide-react";
import type { MakerKind } from "@/lib/types";
import { cn } from "@/lib/utils";

export function MakerBadge({ kind, label }: { kind: MakerKind; label?: string }) {
  const isAi = kind === "ai";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        isAi
          ? "bg-sky-300/60 text-mint-700 ring-1 ring-sky-500/40"
          : "bg-apricot-300/60 text-apricot-700 ring-1 ring-apricot-500/40",
      )}
    >
      {isAi ? <Bot className="h-3 w-3" aria-hidden /> : <Hammer className="h-3 w-3" aria-hidden />}
      <span>{label ?? (isAi ? "AI 已接单" : "人工已接单")}</span>
    </span>
  );
}
