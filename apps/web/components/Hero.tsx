import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-paper-200 bg-gradient-to-br from-paper-50 via-mint-300/40 to-apricot-300/30 shadow-card"
      aria-labelledby="hero-title"
    >
      <div className="relative grid items-center gap-6 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-mint-700 ring-1 ring-mint-300">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-500" />
            <span>构建愿望，被构建</span>
          </p>
          <h1
            id="hero-title"
            className="font-display text-3xl leading-snug text-ink-900 sm:text-4xl lg:text-5xl"
          >
            把你想要的软件
            <br className="hidden sm:inline" />
            许愿到岛上来
          </h1>
          <p className="max-w-xl text-base leading-7 text-ink-700">
            你说「我想要一个 XX」，人类开发者或 AI 构建 Agent 把它做出来。
            <br className="hidden sm:inline" />
            像逛小红书一样浏览别人的许愿，给一颗赞，或者认领一个愿望。
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              className="rounded-xl bg-mint-500 px-5 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-mint-700"
            >
              开始许愿
            </Link>
            <Link
              href="/?sort=new"
              className="rounded-xl border border-paper-200 bg-white/70 px-5 py-2.5 text-sm font-medium text-ink-700 transition hover:border-mint-500 hover:text-mint-700"
            >
              逛逛最新愿望
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-[16/10] w-full max-w-md lg:max-w-none">
          <Image
            src="/brand/hero.png"
            alt="许愿岛主视觉：飘浮的小岛上挂满写有愿望的小卡片"
            fill
            priority
            sizes="(min-width: 1024px) 480px, (min-width: 640px) 70vw, 100vw"
            className="object-contain"
          />
        </div>
      </div>
    </section>
  );
}
