"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { about } from "@/lib/content";
import { easeOutSoft, inView } from "@/lib/motion";
import { MessageCircle, X, Send } from "lucide-react";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="text-3xl font-medium tracking-tight text-white/90 sm:text-4xl">{children}</h2>
      <div className="mt-3 h-px w-12 bg-white/20" />
    </div>
  );
}

function ChatDialog({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<{ from: string; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("deepseek-key") || "";
  });
  const [freeLeft, setFreeLeft] = useState<number | null>(null);
  const [needOwnKey, setNeedOwnKey] = useState(false);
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
        }),
      });
      const data = await res.json();
      if (data.needOwnKey !== undefined) { setNeedOwnKey(data.needOwnKey); setFreeLeft(data.freeLeft); }
      if (data.error) {
        setMessages(prev => [...prev, { from: "Zoe", text: data.error }]);
      } else {
        setMessages(prev => [...prev, { from: "Zoe", text: data.reply }]);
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
          {/* Free quota counter */}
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
          {/* API Key input — at bottom when free exhausted */}
          {needOwnKey && (
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] p-3">
              <p className="text-xs text-white/40 mb-2">免费次数已用完，请填写你的 DeepSeek API Key</p>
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

export function About() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <section id="about" className="relative mx-auto flex min-h-[90dvh] max-w-7xl flex-col justify-center px-6 pt-24 pb-4 sm:px-10 sm:pt-32 sm:pb-8 lg:px-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-16">
        {/* Left — 产品观 + personal text */}
        <div className="lg:col-span-1">
          <SectionTitle>About</SectionTitle>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inView}
            transition={{ duration: 0.9, ease: easeOutSoft }}
            className="flex flex-col gap-6"
          >
            <h3 className="text-xl leading-relaxed text-white/70">{about.heading}</h3>
            <p className="text-base leading-relaxed text-white/50">{about.paragraphs[0]}</p>
            <p className="text-base leading-relaxed text-white/45">{about.paragraphs[1]}</p>
          </motion.div>
        </div>

        {/* Right — 去聊聊 */}
        <div className="flex items-center justify-center lg:col-span-2">
          <button
            onClick={() => setChatOpen(true)}
            className="group relative inline-flex items-center gap-3 rounded-full px-8 py-4 text-base font-medium text-white/80 transition-all duration-500 hover:text-white"
            style={{
              background: "rgba(91, 156, 245, 0.15)",
              border: "1px solid rgba(91, 156, 245, 0.3)",
              boxShadow: "0 0 30px rgba(91, 156, 245, 0.1)",
            }}
          >
            <MessageCircle className="h-5 w-5" strokeWidth={1.5} />
            去聊聊
            <span className="text-white/50">→</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {chatOpen && <ChatDialog onClose={() => setChatOpen(false)} />}
      </AnimatePresence>

          </section>
  );
}
