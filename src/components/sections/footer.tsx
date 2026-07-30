"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, X, Send, Copy, Check } from "lucide-react";
import { contact } from "@/lib/content";
import { easeOutSoft, inView } from "@/lib/motion";

function ChatDialog({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<{ from: string; text: string }[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("chat-log") || "[]"); } catch { return []; }
  });

  const saveLog = (msgs: { from: string; text: string }[]) => {
    try { localStorage.setItem("chat-log", JSON.stringify(msgs.slice(-50))); } catch {}
  };
  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("deepseek-key") || "";
  });
  const [freeLeft, setFreeLeft] = useState<number | null>(null);
  const [needOwnKey, setNeedOwnKey] = useState(false);
  const [provider, setProvider] = useState<"deepseek" | "openai" | "anthropic">(() => {
    if (typeof window === "undefined") return "deepseek";
    return (localStorage.getItem("ai-provider") as any) || "deepseek";
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/chat").then(r => r.json()).then(d => {
      setFreeLeft(d.freeLeft);
      setNeedOwnKey(d.needOwnKey);
    }).catch(() => {});
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || loading || (needOwnKey && !apiKey)) return;

    const userMsg = { from: "You", text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.from === "You" ? "user" : "assistant",
            content: m.text
          })),
          apiKey: apiKey || undefined,
          provider,
        }),
      });
      const data = await res.json();
      if (data.needOwnKey !== undefined) { setNeedOwnKey(data.needOwnKey); setFreeLeft(data.freeLeft); }
      if (data.keyInvalid) {
        setApiKey(""); localStorage.removeItem("deepseek-key");
        setNeedOwnKey(true);
        setMessages(prev => [...prev, { from: "Zoe", text: "API Key 好像不对，请重新输入 🙏" }]);
      } else if (data.error) {
        setMessages(prev => { const next = [...prev, { from: "Zoe", text: data.error }]; saveLog(next); return next; });
      } else {
        setMessages(prev => { const next = [...prev, { from: "Zoe", text: data.reply }]; saveLog(next); return next; });
        setFreeLeft(data.freeLeft);
        setNeedOwnKey(data.needOwnKey);
      }
    } catch {
      setMessages(prev => [...prev, { from: "Zoe", text: "网络错误，请稍后重试" }]);
    }
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative z-10 flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#12121a] backdrop-blur-xl"
        style={{ boxShadow: "0 16px 64px rgba(0,0,0,0.6)" }}>
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            <span className="text-sm font-medium text-white/70">Zoe</span>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-white/40 hover:text-white/70">
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {freeLeft !== null && (
            <div className="text-center">
              <span className="text-xs text-white/25">
                免费提问 {freeLeft > 0 ? `剩余 ${freeLeft}/3 次` : "已用完"}
              </span>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.from === "You" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.from === "You" ? "bg-blue-500/20 text-white/80" : "bg-white/[0.04] text-white/60"
              }`}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white/[0.04] px-4 py-2.5 text-sm text-white/30">输入中...</div>
            </div>
          )}
        </div>
        <div className="border-t border-white/[0.06] p-4 flex flex-col gap-3">
          {needOwnKey && (
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] p-3">
              <p className="text-xs text-white/40 mb-2">免费次数已用完，请选择供应商并填写 API Key</p>
              <select value={provider} onChange={(e) => { setProvider(e.target.value as any); localStorage.setItem("ai-provider", e.target.value); }}
                className="w-full rounded-lg border border-white/[0.06] bg-[#1a1a24] px-3 py-2 text-sm text-white/70 outline-none mb-2 [&>option]:bg-[#1a1a24] [&>option]:text-white/80">
                <option value="deepseek">DeepSeek</option>
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic (Claude)</option>
              </select>
              <input value={apiKey} onChange={(e) => { setApiKey(e.target.value); localStorage.setItem("deepseek-key", e.target.value); }}
                type="password" placeholder="sk-..."
                className="w-full rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-sm text-white/60 outline-none" />
            </div>
          )}
          <div className="flex items-center gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
              placeholder={(needOwnKey && !apiKey) ? "请先填写API Key" : "输入消息..."}
              disabled={(needOwnKey && !apiKey) || loading}
              className="flex-1 rounded-full border border-white/[0.06] bg-white/[0.02] px-4 py-2 text-sm text-white/70 outline-none placeholder:text-white/20 disabled:opacity-30" />
            <button onClick={sendMessage} disabled={(needOwnKey && !apiKey) || loading}
              className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/20 text-blue-400 transition-colors hover:bg-blue-500/30 disabled:opacity-30">
              <Send className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ContactPopup({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState("");

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    });
  };

  const items = [
    { label: "邮箱", value: contact.email },
    { label: "手机/微信", value: "19509998657" },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        className="relative z-10 w-full max-w-sm rounded-[24px] border border-white/[0.08] bg-[#12121a] p-8 backdrop-blur-xl"
        style={{ boxShadow: "0 16px 64px rgba(0,0,0,0.6)" }}>
        <button onClick={onClose} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-white/40 hover:text-white/70">
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <h3 className="text-lg font-medium text-white/80 mb-6">{contact.heading}</h3>
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.05] px-4 py-3">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-white/30 mb-0.5">{item.label}</div>
                <div className="text-sm text-white/70">{item.value}</div>
              </div>
              <button onClick={() => copy(item.value, item.label)}
                className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.05] text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white/80">
                {copied === item.label ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Footer() {
  const [chatOpen, setChatOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <footer className="relative overflow-hidden px-6 pb-16 pt-32 sm:px-10 lg:px-16">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-ink/15 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-96 w-[80%] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(91,156,245,0.2), rgba(91,156,245,0.08), transparent 70%)" }} />

      <div className="relative mx-auto max-w-6xl">
        <motion.p
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={inView} transition={{ duration: 0.9, ease: easeOutSoft }}
          className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
          {contact.eyebrow}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 28, filter: "blur(6px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={inView} transition={{ duration: 1.1, ease: easeOutSoft }}
          className="text-balance mt-6 max-w-4xl font-medium text-ink [font-size:var(--text-hero)] [letter-spacing:var(--text-hero--letter-spacing)] [line-height:var(--text-hero--line-height)]">
          {contact.heading}
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={inView} transition={{ duration: 0.9, ease: easeOutSoft, delay: 0.1 }}
          className="mt-10">
          <button
            onClick={() => setChatOpen(true)}
            className="group relative inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper shadow-[var(--shadow-soft)] transition-all duration-500 hover:shadow-[var(--shadow-lift)] hover:bg-ink/90">
            <span className="relative">{contact.cta}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.5} />
          </button>
        </motion.div>

        <div className="mt-24 flex flex-col gap-8 border-t border-ink/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {contact.socials.map((s) => (
              <button key={s.label} onClick={() => setContactOpen(true)}
                className="group inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink">
                {s.label}
              </button>
            ))}
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{contact.colophon}</p>
        </div>
      </div>

      <AnimatePresence>
        {chatOpen && <ChatDialog onClose={() => setChatOpen(false)} />}
        {contactOpen && <ContactPopup onClose={() => setContactOpen(false)} />}
      </AnimatePresence>
    </footer>
  );
}
