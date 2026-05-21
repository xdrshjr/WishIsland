"use client";

import { useState, useTransition } from "react";
import { Bot, Hammer, Loader2 } from "lucide-react";
import { createClaim } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Props {
  wishId: string;
}

type ToastMsg = { variant: "ok" | "error"; text: string } | null;

export function ClaimActions({ wishId }: Props) {
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<ToastMsg>(null);
  const [active, setActive] = useState<"human" | "ai" | null>(null);

  function claim(kind: "human" | "ai") {
    setActive(kind);
    setToast(null);
    startTransition(async () => {
      const res = await createClaim(wishId, kind);
      if (res.error || !res.data) {
        setToast({
          variant: "error",
          text: `认领失败（${res.error?.code ?? "UNKNOWN"}），稍后再试。`,
        });
        return;
      }
      setToast({
        variant: "ok",
        text:
          kind === "ai"
            ? "已为你召唤 AI 构建者，稍后请回来查看进展"
            : "已发起人工接单意向，我们会通过站内信通知你",
      });
    });
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => claim("ai")}
        disabled={pending}
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-xl bg-mint-500 px-4 py-3 text-sm font-medium text-white shadow-card transition hover:bg-mint-700 disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {pending && active === "ai" ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Bot className="h-4 w-4" aria-hidden />
        )}
        召唤 AI 构建者 (Beta 排队中)
      </button>

      <button
        type="button"
        onClick={() => claim("human")}
        disabled={pending}
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-xl border border-paper-200 bg-white px-4 py-3 text-sm font-medium text-ink-900 transition hover:border-mint-500 hover:text-mint-700 disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {pending && active === "human" ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Hammer className="h-4 w-4" aria-hidden />
        )}
        我来人工认领
      </button>

      {toast ? (
        <p
          role={toast.variant === "error" ? "alert" : "status"}
          className={cn(
            "rounded-xl px-3 py-2 text-xs",
            toast.variant === "ok"
              ? "bg-mint-300/60 text-mint-700"
              : "bg-apricot-300/60 text-apricot-700",
          )}
        >
          {toast.text}
        </p>
      ) : null}
    </div>
  );
}
