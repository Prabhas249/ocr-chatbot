"use client";

import { useState } from "react";
import { Copy, Check, FileText, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { getStats } from "@/lib/qa";

interface OcrViewerProps {
  imageUrl: string;
  text: string;
}

export function OcrViewer({ imageUrl, text }: OcrViewerProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"image" | "text">("text");
  const stats = getStats(text);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <div className="flex gap-0.5">
          {(["image", "text"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "image" ? (
                <ImageIcon className="w-3 h-3" />
              ) : (
                <FileText className="w-3 h-3" />
              )}
              {tab === "image" ? "Image" : `Text (${stats.words})`}
            </button>
          ))}
        </div>

        {activeTab === "text" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-green-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "image" ? (
          <img
            src={imageUrl}
            alt="Uploaded"
            className="w-full h-auto rounded-lg"
          />
        ) : (
          <pre className="text-xs text-muted-foreground font-mono leading-relaxed whitespace-pre-wrap break-words">
            {text}
          </pre>
        )}
      </div>

      <div className="flex items-center gap-3 px-4 py-2 border-t border-border text-[11px] text-muted-foreground font-mono tabular-nums">
        <span>{stats.words}w</span>
        <span className="text-border">|</span>
        <span>{stats.chars}c</span>
        <span className="text-border">|</span>
        <span>{stats.lines}L</span>
      </div>
    </motion.div>
  );
}
