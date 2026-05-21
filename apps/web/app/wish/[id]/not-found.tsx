import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return (
    <div className="py-16">
      <EmptyState
        variant="empty"
        title="找不到这个愿望"
        description="它可能已经被收下，或者从未存在过。"
        action={
          <Link
            href="/"
            className="rounded-xl bg-mint-500 px-4 py-2 text-sm font-medium text-white shadow-card transition hover:bg-mint-700"
          >
            回到首页
          </Link>
        }
      />
    </div>
  );
}
