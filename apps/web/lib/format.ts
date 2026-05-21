/** Format an integer with K/W (Chinese) abbreviation: 1234 → "1.2K", 23456 → "2.3W". */
export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return (n / 10000).toFixed(1).replace(/\.0$/, "") + "W";
}

/** "3 分钟前 / 2 小时前 / 5 天前" — coarse-grained relative time. */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const diff = Math.max(0, now.getTime() - ts) / 1000;
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} 天前`;
  if (diff < 86400 * 365) return `${Math.floor(diff / (86400 * 30))} 个月前`;
  return `${Math.floor(diff / (86400 * 365))} 年前`;
}

export function categoryLabel(category: string): string {
  switch (category) {
    case "tool":
      return "工具";
    case "website":
      return "网站";
    case "game":
      return "小游戏";
    case "ai_app":
      return "AI 应用";
    case "other":
      return "其他";
    default:
      return category;
  }
}

export function statusLabel(status: string): string {
  switch (status) {
    case "open":
      return "等待接单";
    case "claimed":
      return "已被认领";
    case "building":
      return "构建中";
    case "delivered":
      return "已交付";
    default:
      return status;
  }
}
