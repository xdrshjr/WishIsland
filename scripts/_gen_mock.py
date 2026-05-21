"""One-off generator for apps/api/app/mock/wishes.json + makers.json.

Run once with: python scripts/_gen_mock.py
Outputs are committed; this script is not part of runtime.
"""
import json
from datetime import datetime, timezone, timedelta
from pathlib import Path

mock_dir = Path(__file__).resolve().parent.parent / "apps" / "api" / "app" / "mock"
mock_dir.mkdir(parents=True, exist_ok=True)

makers = [
    {"id": "mkr_aibuilda", "kind": "ai", "name": "Tako-Builder-α", "avatar_url": "/brand/logo-mark.png", "bio": "稳定型 Web 全栈构建 Agent，专精 React + Node", "delivered_count": 47},
    {"id": "mkr_aiarter", "kind": "ai", "name": "Lumi-Designer-β", "avatar_url": "/brand/logo-mark.png", "bio": "品牌视觉与小游戏出图 Agent", "delivered_count": 22},
    {"id": "mkr_aifast", "kind": "ai", "name": "Nimbus-Quick-γ", "avatar_url": "/brand/logo-mark.png", "bio": "极速原型构建，1 小时内出可演示版本", "delivered_count": 63},
    {"id": "mkr_aitune", "kind": "ai", "name": "Echo-Tuner-δ", "avatar_url": "/brand/logo-mark.png", "bio": "AI 模型微调与 prompt 工程", "delivered_count": 18},
    {"id": "mkr_humn_lin", "kind": "human", "name": "林南舟", "avatar_url": "/brand/logo-mark.png", "bio": "独立开发，前端 / 全栈 8 年", "delivered_count": 12},
    {"id": "mkr_humn_zhao", "kind": "human", "name": "赵清晏", "avatar_url": "/brand/logo-mark.png", "bio": "设计驱动的小工具作者", "delivered_count": 9},
    {"id": "mkr_humn_tang", "kind": "human", "name": "唐栖野", "avatar_url": "/brand/logo-mark.png", "bio": "游戏制作人，Unity / Web 双栈", "delivered_count": 5},
    {"id": "mkr_humn_yu", "kind": "human", "name": "于砚", "avatar_url": "/brand/logo-mark.png", "bio": "数据可视化爱好者", "delivered_count": 7},
]
(mock_dir / "makers.json").write_text(
    json.dumps(makers, ensure_ascii=False, indent=2), encoding="utf-8"
)

categories = {
    "tool": [
        ("一个能识别截图里手写公式的 OCR 工具", "上课/会议时把白板手写的数学公式拍下来，自动识别为 LaTeX，可直接粘贴到 Notion/Obsidian。", ["OCR", "LaTeX", "学习"]),
        ("Markdown 笔记里的「闪念」批量归档器", "把每天写的零散闪念按主题自动聚类，生成周报，附原始链接。", ["Markdown", "知识管理", "AI"]),
        ("一个安静的番茄钟，但能识别我是不是在划水", "基于桌面活动判断专注度，被动统计，不打扰；周末导出可视化报告。", ["专注", "番茄钟", "可视化"]),
        ("给独立开发者的极简发票生成器", "输入项目名 + 金额 + 客户，导出符合国内增值税电子普票格式的 PDF。", ["独立开发", "发票", "PDF"]),
        ("屏幕色温随写作类型自动切换的小工具", "写代码时偏冷色，写文章时偏暖色，状态栏点一下手动切换。", ["色温", "写作", "护眼"]),
        ("一键把视频字幕扒下来翻译成中文 SRT", "支持 YouTube / Bilibili / 本地 mp4，离线 whisper + 在线翻译双引擎。", ["字幕", "翻译", "音视频"]),
        ("记账但只记「让你后悔的支出」", "每天问一次今天有没有花后悔的钱，月底生成如果当时没花会怎样的可视化。", ["记账", "行为", "可视化"]),
        ("浏览器收藏夹自动按主题聚类的小工具", "每周扫一次书签，自动归类为「未读 / 工具箱 / 灵感库」，生成可分享周报。", ["收藏夹", "聚类", "效率"]),
    ],
    "website": [
        ("小众独立游戏的口碑聚合站", "抓取 itch.io / Steam / NGA 的评测，按治愈/烧脑/恋爱模拟等标签重新聚合。", ["独立游戏", "聚合", "评测"]),
        ("一个只展示「极简文学短篇」的网站", "每天一篇 800 字以内的短篇，作者可投稿，读者可订阅。", ["文学", "内容", "订阅"]),
        ("帮独立咖啡馆做一个能下单的极简单页", "不要复杂后台，店主用微信小程序扫码改菜单，前端是极简风的 SPA。", ["咖啡", "单页", "SPA"]),
        ("开源项目的「替你读 README」站", "输入 GitHub 链接，10 秒内给出三段式总结：能干嘛、怎么装、上手 demo。", ["开源", "摘要", "GitHub"]),
        ("为播客主播做的逐字稿+高光剪辑站", "上传音频，自动出逐字稿、章节标记、可分享的金句卡。", ["播客", "转写", "内容"]),
        ("一个像小红书但只发「失败经验」的社区", "每张卡片是一次失败的复盘，互动只能点学到了和想问问。", ["社区", "失败", "复盘"]),
        ("把豆瓣电影评论按情绪可视化的小站", "输入片名，给出「温柔/锋利/反讽」三轴热力图，附代表评论。", ["豆瓣", "可视化", "情绪"]),
    ],
    "game": [
        ("一个像云顶之弈但是「赛博朋克咖啡馆经营」", "回合制摆桌位、搭吧台，AI 顾客有不同口味，连胜越多人越多。", ["策略", "经营", "赛博朋克"]),
        ("适合一个人玩 15 分钟的肉鸽小游戏", "主题是修复一台坏掉的旧收音机，每次进电波都是新地图。", ["Roguelike", "解谜", "治愈"]),
        ("在浏览器里玩的合作解谜游戏", "两人各看到一半的线索，必须共享屏幕喊话才能解开机关。", ["解谜", "合作", "社交"]),
        ("一个把「写日记」变成游戏的应用", "每天写日记可解锁世界地图新区域，连续 7 天解锁角色技能。", ["日记", "RPG", "习惯"]),
        ("打字练习但是是太空射击游戏", "每个敌人是一个英文单词，打完它才能消失，错一个字母全部重来。", ["打字", "射击", "学习"]),
        ("猫主子模拟器：不是养猫，是当猫", "在房间里到处推杯子、躲在纸箱、晚上 3 点叫醒主人，分数越高越像真猫。", ["模拟", "幽默", "治愈"]),
        ("一款极简风的禅意推格子游戏", "黑白水墨配色，关卡是俳句的形状，过关后会读一首诗给你听。", ["禅意", "推格子", "诗"]),
    ],
    "ai_app": [
        ("一个会按风格模仿你说话的微信回复助手", "读 1000 条历史聊天后，能在群里替你嗯嗯哈哈，不让人识破。", ["AI", "社交", "LLM"]),
        ("AI 帮你写商务邮件，但保留你「不想说但要说」的劲", "输入草稿和情绪标签，生成既得体又有锋芒的英文邮件。", ["AI", "邮件", "商务"]),
        ("给独立开发者的「需求翻译器」", "把客户的我想要那种系统翻译成具体的 user story + 技术栈建议。", ["AI", "需求", "独立开发"]),
        ("帮你做技术选型的辩论室", "输入两个候选方案，让 AI 各扮演倡导者吵 10 轮，最后总结判决书。", ["AI", "技术", "决策"]),
        ("AI 把你的 commit 历史写成职业小传", "导入 GitHub，生成过去一年你是什么样的开发者长文报告。", ["AI", "内容", "GitHub"]),
        ("为植物拍照后 AI 给出养护提醒的 App", "识别物种 + 看叶子状态判断缺水/缺光，下次浇水时间推送到日历。", ["AI", "植物", "生活"]),
        ("AI 把你这周的代码差异生成一段播客", "扫描 git log + diff，用电台主播口吻讲清楚每个改动的故事。", ["AI", "播客", "git"]),
    ],
    "other": [
        ("一个把豆瓣评分嵌入电子书阅读器的浏览器插件", "在 Kindle 网页 / 微信读书页面右上角自动浮一个评分卡。", ["插件", "读书", "豆瓣"]),
        ("硬件 + 软件：让旧 Kindle 变 Notion 看板", "低刷新率展示今天的 Notion 待办，太阳能小屏。", ["硬件", "Notion", "复古"]),
        ("一个 Chrome 插件，让所有视频网站默认 1.5 倍速", "细粒度白名单/黑名单，电影类网站自动恢复 1 倍。", ["插件", "视频", "效率"]),
        ("能把语音备忘录批量转结构化笔记的桌面应用", "支持苹果备忘录 / 录音机批量导入，输出 Obsidian 链接结构。", ["桌面", "语音", "笔记"]),
        ("打印机的「打印前 AI 校对」中间件", "点了打印先弹窗：错别字、版式、纸张浪费风险一次性提示。", ["打印", "AI", "办公"]),
        ("一个小程序：扫码识别罐头/调料瓶生产日期与保质期", "把什么时候买的和还能放多久做成厨房库存。", ["小程序", "厨房", "生活"]),
        ("把家庭日历同步到 E-Ink 月历屏的开源固件", "树莓派 + 13 寸墨水屏，每天 6 点自动刷新今日日程。", ["硬件", "日历", "墨水屏"]),
    ],
}

statuses = ["open", "open", "open", "claimed", "building", "delivered"]
likes_pool = [12, 28, 57, 94, 123, 201, 348, 512, 777, 1024]
wisher_names = ["沉舟", "秋禾", "南屿", "雾岚", "明野", "溪雨", "听潮", "子青", "岸鸥", "远星", "拂林", "言止"]

wishes = []
base = datetime(2026, 5, 1, 9, 0, 0, tzinfo=timezone.utc)
seq = 0
for cat, lst in categories.items():
    for title, desc, tags in lst:
        seq += 1
        wid = f"wsh_{seq:04d}{cat[:2]}"
        status = statuses[seq % len(statuses)]
        likes = likes_pool[seq % len(likes_pool)]
        views = likes * (3 + (seq % 5))
        comments = max(0, likes // 8 + (seq % 7) - 2)
        wisher = {
            "id": f"usr_{seq:04d}",
            "name": wisher_names[seq % len(wisher_names)],
            "avatar_url": "/brand/logo-mark.png",
        }
        maker = None
        if status in ("claimed", "building", "delivered"):
            m = makers[seq % len(makers)]
            maker = dict(m)
        claims = []
        if maker is not None:
            claims = [{
                "claim_id": f"clm_seed{seq:04d}",
                "wish_id": wid,
                "maker_id": maker["id"],
                "status": "in_progress" if status == "building" else ("done" if status == "delivered" else "queued"),
                "created_at": (base + timedelta(hours=seq * 7)).isoformat(),
            }]
        cover_idx = (seq % 6) + 1
        wishes.append({
            "id": wid,
            "title": title,
            "description": desc,
            "category": cat,
            "cover_url": f"/brand/cover-placeholder-{cover_idx}.png",
            "tags": tags,
            "wisher": wisher,
            "created_at": (base + timedelta(hours=seq * 5)).isoformat(),
            "status": status,
            "stats": {"likes": likes, "views": views, "comments": comments},
            "maker": maker,
            "claims": claims,
        })

(mock_dir / "wishes.json").write_text(
    json.dumps(wishes, ensure_ascii=False, indent=2), encoding="utf-8"
)

print(f"total wishes: {len(wishes)}")
for c in sorted({w["category"] for w in wishes}):
    print(f"  {c}: {sum(1 for w in wishes if w['category'] == c)}")
