"use client";

import { CloudOff, Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "empty" | "loading" | "error";

interface Props {
  variant: Variant;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const PRESET: Record<Variant, { icon: React.ComponentType<{ className?: string }>; title: string; description: string }> = {
  empty: {
    icon: Inbox,
    title: "这里还空空的",
    description: "换个分类试试，或者第一个来许愿。",
  },
  loading: {
    icon: Loader2,
    title: "正在打捞愿望…",
    description: "稍等一下，岛上风有点慢。",
  },
  error: {
    icon: CloudOff,
    title: "岛屿暂时联系不上",
    description: "后端服务可能正在重启，等几秒后重试一下。",
  },
};

export function EmptyState({ variant, title, description, action, className }: Props) {
  const preset = PRESET[variant];
  const Icon = preset.icon;
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "mx-auto flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-paper-200 bg-white/60 px-6 py-10 text-center shadow-card",
        className,
      )}
    >
      <span
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full",
          variant === "error" ? "bg-apricot-300/60 text-apricot-700" : "bg-mint-300/60 text-mint-700",
        )}
      >
        <Icon className={cn("h-6 w-6", variant === "loading" && "animate-spin")} />
      </span>
      <div className="space-y-1">
        <p className="font-display text-lg text-ink-900">{title ?? preset.title}</p>
        <p className="text-sm text-ink-500">{description ?? preset.description}</p>
      </div>
      {action}
    </div>
  );
}
