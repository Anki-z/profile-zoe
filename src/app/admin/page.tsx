"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [detail, setDetail] = useState<any[]>([]);
  const [selectedIP, setSelectedIP] = useState("");

  const ADMIN_PW = "zoe2025";

  const checkAuth = () => {
    if (pw === ADMIN_PW) { setAuthed(true); fetchLogs(); }
    else alert("密码错误");
  };

  const fetchLogs = async () => {
    const res = await fetch("/api/chat?logs=1");
    const data = await res.json();
    setLogs(data.logs || []);
  };

  const viewIP = async (ip: string) => {
    const res = await fetch(`/api/chat?ip=${ip}`);
    const data = await res.json();
    setDetail(data.entries || []);
    setSelectedIP(ip);
  };

  if (!authed) {
    return (
      <div style={{ background: "#0a0a0f", color: "#e8e6e1", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <h2 style={{ marginBottom: 16 }}>Chat Logs</h2>
          <input type="password" value={pw} onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key === "Enter" && checkAuth()}
            placeholder="管理员密码"
            style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #333", background: "#111", color: "#fff", marginRight: 8 }} />
          <button onClick={checkAuth}
            style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#5b9cf5", color: "#fff", cursor: "pointer" }}>
            进入
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#0a0a0f", color: "#e8e6e1", minHeight: "100vh", padding: "40px 20px", maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>对话日志</h1>

      {detail.length > 0 && (
        <div style={{ marginBottom: 32, padding: 20, background: "#111118", borderRadius: 16, border: "1px solid #222" }}>
          <button onClick={() => { setDetail([]); setSelectedIP(""); }}
            style={{ padding: "4px 12px", borderRadius: 8, border: "1px solid #333", background: "transparent", color: "#aaa", cursor: "pointer", marginBottom: 16 }}>
            ← 返回列表
          </button>
          <h3 style={{ fontSize: 16, marginBottom: 16, color: "#5b9cf5" }}>IP: {selectedIP}</h3>
          {detail.map((entry: any, i: number) => (
            <div key={i} style={{ marginBottom: 20, padding: 16, background: "#0a0a0f", borderRadius: 12 }}>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 8 }}>{new Date(entry.time).toLocaleString()}</div>
              {entry.messages.map((m: any, j: number) => (
                <div key={j} style={{ marginBottom: 6, padding: "6px 10px", borderRadius: 8, background: m.role === "assistant" ? "rgba(91,156,245,0.1)" : "rgba(255,255,255,0.03)" }}>
                  <span style={{ fontSize: 10, color: m.role === "assistant" ? "#5b9cf5" : "#666", marginRight: 8 }}>
                    {m.role === "assistant" ? "Zoe" : "访客"}
                  </span>
                  <span style={{ fontSize: 12, color: "#ccc", whiteSpace: "pre-wrap" }}>{m.content}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {detail.length === 0 && (
        <div>
          {logs.length === 0 && <p style={{ color: "#555" }}>暂无对话记录</p>}
          {logs.map((l: any) => (
            <div key={l.ip} onClick={() => viewIP(l.ip)}
              style={{ padding: "12px 16px", marginBottom: 8, background: "#111118", borderRadius: 12, border: "1px solid #222", cursor: "pointer", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 14 }}>{l.ip}</span>
              <span style={{ fontSize: 12, color: "#555" }}>{l.entries} 次对话 · 最后 {l.last ? new Date(l.last).toLocaleDateString() : "-"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
