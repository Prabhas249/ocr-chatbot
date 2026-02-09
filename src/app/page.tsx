"use client";

import { useState } from "react";
import { UploadZone } from "@/components/upload-zone";
import { ChatInterface } from "@/components/chat-interface";
import { OcrViewer } from "@/components/ocr-viewer";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Scan, ScanText } from "lucide-react";

type AppState = "upload" | "processing" | "chat";

export default function Home() {
  const [state, setState] = useState<AppState>("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);

  const handleFileUpload = async (file: File) => {
    setImageUrl(URL.createObjectURL(file));
    setState("processing");
    setOcrProgress(0);

    const { performOCR } = await import("@/lib/ocr");

    try {
      const text = await performOCR(file, (progress) => {
        setOcrProgress(Math.round(progress * 100));
      });
      setExtractedText(text);
      setState("chat");
    } catch (err) {
      console.error("OCR failed:", err);
      alert("OCR failed. Please try a clearer image.");
      setState("upload");
    }
  };

  const handleReset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setState("upload");
    setImageUrl("");
    setExtractedText("");
    setOcrProgress(0);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
            <ScanText className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold tracking-tight">
            OCR Chatbot
          </span>
        </div>

        {state !== "upload" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            New
          </Button>
        )}
      </header>

      {/* Main */}
      <main className="flex-1 flex">
        <AnimatePresence mode="wait">
          {state === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center p-8"
            >
              <UploadZone onUpload={handleFileUpload} />
            </motion.div>
          )}

          {state === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center p-8"
            >
              <div className="flex flex-col items-center gap-6 max-w-xs w-full">
                <div className="w-28 h-28 rounded-xl overflow-hidden border border-border">
                  <img
                    src={imageUrl}
                    alt="Processing"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Scan className="w-3.5 h-3.5 text-primary animate-pulse" />
                      Extracting text...
                    </span>
                    <span className="font-mono text-primary tabular-nums">
                      {ocrProgress}%
                    </span>
                  </div>
                  <Progress value={ocrProgress} className="h-1.5" />
                </div>

                <p className="text-[11px] text-muted-foreground text-center">
                  Runs in your browser — nothing leaves your device
                </p>
              </div>
            </motion.div>
          )}

          {state === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col lg:flex-row"
            >
              <div className="w-full lg:w-[380px] lg:border-r border-border p-3 h-[35vh] lg:h-[calc(100vh-49px)]">
                <OcrViewer imageUrl={imageUrl} text={extractedText} />
              </div>

              <div className="flex-1 flex flex-col h-[65vh] lg:h-[calc(100vh-49px)]">
                <ChatInterface extractedText={extractedText} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
