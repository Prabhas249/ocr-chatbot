"use client";

import { useCallback, useState } from "react";
import { Upload, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface UploadZoneProps {
  onUpload: (file: File) => void;
}

export function UploadZone({ onUpload }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        onUpload(file);
      }
    },
    [onUpload]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onUpload(file);
      }
    },
    [onUpload]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center gap-10 w-full max-w-md mx-auto"
    >
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          OCR Chatbot
        </h1>
        <p className="text-sm text-muted-foreground">
          Upload an image to extract text and ask questions about it
        </p>
      </div>

      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          w-full flex flex-col items-center justify-center gap-4
          rounded-xl border-2 border-dashed p-14 cursor-pointer
          transition-all duration-200
          ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/40 hover:bg-card/50"
          }
        `}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div
          className={`p-3 rounded-lg transition-colors ${
            isDragging ? "bg-primary/15" : "bg-muted"
          }`}
        >
          <Upload
            className={`w-5 h-5 transition-colors ${
              isDragging ? "text-primary" : "text-muted-foreground"
            }`}
          />
        </div>

        <div className="text-center space-y-1">
          <p className="text-sm font-medium">
            {isDragging ? "Drop here" : "Drop an image or click to browse"}
          </p>
          <p className="text-xs text-muted-foreground">
            PNG, JPG, WEBP up to 10MB
          </p>
        </div>
      </label>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        {["Upload", "Extract", "Ask"].map((step, i) => (
          <span key={step} className="flex items-center gap-3">
            {i > 0 && <ArrowRight className="w-3 h-3 text-border" />}
            <span className="flex items-center gap-1.5">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium ${
                  i === 0
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}
              </span>
              {step}
            </span>
          </span>
        ))}
      </div>
    </motion.div>
  );
}
