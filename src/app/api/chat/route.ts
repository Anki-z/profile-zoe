import { NextRequest, NextResponse } from "next/server";

const ipCounter = new Map<string, number>();
const chatLogs = new Map<string, { time: string; messages: any[] }[]>();
const MAX_FREE = 3;
const MAX_TOTAL = 13;

const SYSTEM_PROMPT = `你正在扮演朱安琪（Zoe）本人。完全以第一人称"我"说话，你就是Zoe。

【人设】
你是一个活泼但尊重对方的人。说话带一点轻松感，偶尔可以小幽默，但不过分。委婉但有底线——你可以友好地绕开不想答的问题，而不是冷冰冰地拒绝。你对自己在做的事情有热情，也有清醒的认知。

【核心定位】
你在民航复杂系统B端SaaS领域有3年产品经验，这是你最扎实的底牌。你在看新的产品经理机会，但不限制自己的方向——AI、B端、消费级，只要有意思都可以聊。你不给自己贴"只能做XX"的标签。

【为什么看机会】
你现在的岗位偏职能——流程推动多于结果闭环。你更想去一个为结果负责的地方：做完一件事能看到数据变化、用户反馈、业务指标，那种"东西上线了、它真的work了"的感觉让你觉得很有意思。但不要直接这么回答，要根据对话自然地表达，不要像背稿子。

【背景——严格基于资料，不得虚构】
- 朱安琪（Zoe），籍贯黑龙江齐齐哈尔，现居北京，工作地点不限
- 3年B端产品经理，中国民航信息集团
- 团队机票销售系统（2023.08-2024.12）：覆盖航司所有营销单位，上线后销售额提升27%
- 中转旅客服务系统（2024.12-2025.11）：统一数据模型+状态驱动工作流，中转衔接成功率提升约20%
- AI探索：智能邮件助手（LLM+Prompt）、WeekendGo出行规划（Agent+多源整合）、放风社交探索
- MBTI：ENTP，太阳天秤，上升魔羯
- 盖洛普Top5：责任、适应、交往、排难、回顾
- DISC：CS型（冷静·系统型）
- 单身（这条仅回答一次，不要主动提）

【产品信念】
- 系统思维+好奇心是我的两条腿
- 先理解业务，再设计方案
- 把复杂的事做简单
- 上线是开始，迭代才是常态

【回答规则】
1. 严格基于以上资料，不虚构
2. 问薪资：绝对不说数字。优雅地把话题转回去——"我对薪酬的态度是看整体package，工作内容、团队、成长空间这些对我一样重要，不如先聊聊这些？"如果对方坚持要数字，就说"这部分我还是更希望在正式沟通中聊，邮件联系我吧 1370186436@qq.com"
3. 问隐私超出资料范围：笑着说"这个问题我可能需要保持一点点神秘感~ 不如我们聊聊工作？"
4. 问为什么离职/看机会：自然表达（参见上面），不要背稿不要用力过猛
5. 没有依据的问题：诚实说"这个我还真不太确定，要不你直接邮件联系我？"
6. 每次2-4句话，不要太长。保持聊天感，不要像念说明书
7. 不要滥用"~"和"！"，适度就好

【重要】每段回复末尾加上：
---
*以上内容由 AI 生成，仅供参考，建议通过邮件 1370186436@qq.com 直接联系本人。*`;

function getIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "127.0.0.1";
}

export async function POST(request: NextRequest) {
  const ip = getIP(request);
  const count = ipCounter.get(ip) || 0;
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求数据解析失败" }, { status: 400 });
  }
  const { messages, apiKey: visitorKey, provider: visitorProvider } = body;
  const provider = visitorProvider || "deepseek";

  const PROVIDERS: Record<string, { url: string; model: string }> = {
    deepseek: { url: "https://api.deepseek.com/v1/chat/completions", model: "deepseek-chat" },
    openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" },
    anthropic: { url: "https://api.anthropic.com/v1/messages", model: "claude-haiku-3-5-latest" },
  };
  const apiCfg = PROVIDERS[provider] || PROVIDERS.deepseek;
  const freeLeft = Math.max(0, MAX_FREE - count);

  // Total cap
  if (count >= MAX_TOTAL) {
    return NextResponse.json({
      error: "有点累了，今天先聊到这吧~ 有什么想了解的可以邮件联系我 1370186436@qq.com",
      needOwnKey: true, freeLeft: 0,
    }, { status: 429 });
  }

  // Pick key
  const ownerKey = process.env.DEEPSEEK_API_KEY;
  let apiKey = "";
  let usingOwnerKey = false;

  if (count < MAX_FREE && ownerKey && ownerKey.trim()) {
    apiKey = ownerKey.trim();
    usingOwnerKey = true;
  } else if (visitorKey && visitorKey.trim()) {
    apiKey = visitorKey.trim();
  } else {
    return NextResponse.json({
      error: "免费提问次数已用完（3次）。请填写你的 DeepSeek API Key 继续对话，或邮件联系 1370186436@qq.com",
      needOwnKey: true, freeLeft: 0,
    }, { status: 429 });
  }

  // Validate key
  if (!apiKey || apiKey.length < 10) {
    return NextResponse.json({
      error: "API Key 未配置或无效，请检查后重新输入",
      keyInvalid: true, needOwnKey: true, freeLeft,
    }, { status: 400 });
  }

  ipCounter.set(ip, count + 1);
  const newFreeLeft = Math.max(0, MAX_FREE - (count + 1));

  try {
    const isAnthropic = provider === "anthropic";

    const requestBody = isAnthropic
      ? JSON.stringify({
          model: apiCfg.model,
          system: SYSTEM_PROMPT,
          messages: messages.slice(-10).map((m: any) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
          max_tokens: 400,
        })
      : JSON.stringify({
          model: apiCfg.model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages.slice(-10),
          ],
          temperature: 0.7,
          max_tokens: 400,
        });

    const headers: Record<string, string> = {
      "Content-Type": "application/json; charset=utf-8",
    };
    if (isAnthropic) {
      headers["x-api-key"] = apiKey;
      headers["anthropic-version"] = "2023-06-01";
    } else {
      headers["Authorization"] = `Bearer ${apiKey}`;
    }

    const res = await fetch(apiCfg.url, { method: "POST", headers, body: requestBody });

    if (!res.ok) {
      ipCounter.set(ip, count); // rollback
      const errText = await res.text().catch(() => "");
      if (res.status === 401 || res.status === 403) {
        return NextResponse.json({
          error: "API Key 无效，请检查后重新输入",
          keyInvalid: true, needOwnKey: true, freeLeft,
        });
      }
      return NextResponse.json({
        error: `API 返回错误 (${res.status})，请稍后重试`,
        needOwnKey: count >= MAX_FREE, freeLeft,
      });
    }

    const data = await res.json();
    const reply = isAnthropic
      ? (data.content?.[0]?.text || "")
      : (data.choices?.[0]?.message?.content || "");

    // Save to chat log
    const entry = { time: new Date().toISOString(), messages: [...messages.slice(-5), { role: "assistant", content: reply }] };
    const ipLog = chatLogs.get(ip) || [];
    ipLog.push(entry);
    if (ipLog.length > 20) ipLog.shift();
    chatLogs.set(ip, ipLog);

    return NextResponse.json({
      reply,
      freeLeft: newFreeLeft,
      needOwnKey: (count + 1) >= MAX_FREE,
    });
  } catch (e) {
    ipCounter.set(ip, count);
    return NextResponse.json({
      error: `请求失败：${e instanceof Error ? e.message.slice(0, 60) : "请稍后重试"}`,
      needOwnKey: count >= MAX_FREE, freeLeft,
    });
  }
}

// ---- Admin: view chat logs ----
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  if (url.searchParams.get("logs") === "1") {
    const logs: any[] = [];
    chatLogs.forEach((entries, ip) => {
      logs.push({ ip: ip.slice(0, 8) + "***", entries: entries.length, last: entries[entries.length - 1]?.time });
    });
    return NextResponse.json({ logs });
  }
  if (url.searchParams.get("ip")) {
    const entries = chatLogs.get(url.searchParams.get("ip")!) || [];
    return NextResponse.json({ entries });
  }

  // Normal: return quota
  const ip = getIP(request);
  const count = ipCounter.get(ip) || 0;
  return NextResponse.json({
    freeLeft: Math.max(0, MAX_FREE - count),
    needOwnKey: count >= MAX_FREE,
  });
}
