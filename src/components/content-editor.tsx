"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Edit3, Save, X, Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";

export interface EditableSection {
  id: string;
  title: string;
  content: string;
}

export interface EditableSubSection {
  id: string;
  title: string;
  content: string;
}

interface ContentEditorProps {
  intro?: string;
  story: string;
  reflection: string;
  representativeProjects?: { title: string; content: string }[];
  layout?: "accordion" | "flat";
  onSave: (data: {
    intro?: string;
    story: string;
    reflection: string;
    representativeProjects: { title: string; content: string }[];
  }) => void;
  onClose: () => void;
}

export function ContentEditor({
  intro,
  story,
  reflection,
  representativeProjects = [],
  layout,
  onSave,
  onClose,
}: ContentEditorProps) {
  const [editIntro, setEditIntro] = useState(intro || "");
  const [editStory, setEditStory] = useState(story);
  const [editReflection, setEditReflection] = useState(reflection);
  const [editProjects, setEditProjects] = useState(
    representativeProjects.map((rp, i) => ({ ...rp, _id: `rp-${i}` }))
  );

  const handleSave = () => {
    onSave({
      intro: editIntro || undefined,
      story: editStory,
      reflection: editReflection,
      representativeProjects: editProjects.map(({ title, content }) => ({ title, content })),
    });
    onClose();
  };

  const addSubSection = () => {
    setEditProjects((prev) => [
      ...prev,
      { title: "新模块", content: "", _id: `rp-${Date.now()}` },
    ]);
  };

  const removeSubSection = (id: string) => {
    setEditProjects((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#12121a] backdrop-blur-xl"
        style={{ boxShadow: "0 16px 64px rgba(0,0,0,0.6)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
          <div className="flex items-center gap-2">
            <Edit3 className="h-4 w-4 text-white/50" strokeWidth={1.5} />
            <span className="text-sm font-medium text-white/70">编辑内容</span>
            <span className="font-mono text-[10px] text-white/25 ml-2">支持 Markdown</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleSave} className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs text-white/80 transition-colors hover:bg-white/15">
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} /> 保存
            </button>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-white/40 transition-colors hover:text-white/70">
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 flex flex-col gap-6">
          {intro !== undefined && (
            <EditField label="产品介绍" value={editIntro} onChange={setEditIntro} />
          )}
          <EditField label="产品故事" value={editStory} onChange={setEditStory} />

          {/* 代表项目 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium uppercase tracking-[0.15em] text-white/40">代表项目</span>
              <button onClick={addSubSection} className="flex items-center gap-1 text-xs text-white/40 transition-colors hover:text-white/60">
                <Plus className="h-3 w-3" strokeWidth={1.5} /> 添加模块
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {editProjects.map((rp, i) => (
                <div key={rp._id} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <input
                      value={rp.title}
                      onChange={(e) => {
                        const next = [...editProjects];
                        next[i] = { ...next[i], title: e.target.value };
                        setEditProjects(next);
                      }}
                      className="bg-transparent text-sm font-medium text-white/70 outline-none w-full"
                      placeholder="模块标题"
                    />
                    <button onClick={() => removeSubSection(rp._id)} className="text-white/25 hover:text-red-400 transition-colors">
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                  <textarea
                    value={rp.content}
                    onChange={(e) => {
                      const next = [...editProjects];
                      next[i] = { ...next[i], content: e.target.value };
                      setEditProjects(next);
                    }}
                    rows={6}
                    className="w-full resize-none bg-transparent text-sm leading-relaxed text-white/45 outline-none placeholder:text-white/15"
                    placeholder="模块正文..."
                  />
                </div>
              ))}
            </div>
          </div>

          <EditField label="项目思考" value={editReflection} onChange={setEditReflection} />
        </div>
      </motion.div>
    </motion.div>
  );
}

function EditField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <span className="text-xs font-medium uppercase tracking-[0.15em] text-white/40 mb-2 block">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        className="w-full resize-none rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 text-sm leading-relaxed text-white/60 outline-none placeholder:text-white/15 focus:border-white/[0.1]"
        placeholder={`输入${label}内容...`}
      />
    </div>
  );
}
