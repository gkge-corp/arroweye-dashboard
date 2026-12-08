"use client";

import { FileText } from "lucide-react";
import { useState, type DragEvent } from "react";
import { MINUTES_FILE_TYPES } from "@/hooks/chaser/use-new-meeting";
import { cn } from "@/lib/utils";

interface MinutesDropZoneProps {
  onFile: (file: File) => void;
  onPaste: () => void;
  isReading: boolean;
}

export function MinutesDropZone({ onFile, onPaste, isReading }: MinutesDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={drop}
      className={cn(
        "flex flex-col items-center gap-4 rounded-xl border-2 border-dashed px-6 py-16 text-center transition-colors",
        isDragging
          ? "border-violet-400 bg-violet-50 dark:bg-violet-500/10"
          : "border-transparent bg-zinc-50 dark:bg-zinc-900",
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-xl bg-white text-zinc-500 dark:bg-zinc-800">
        <FileText className={cn("size-5", isReading && "animate-pulse")} />
      </span>
      <div>
        <p className="text-[16px] font-medium">
          {isReading ? "Reading the PDF…" : isDragging ? "Drop the minutes" : "Drop your meeting minutes here"}
        </p>
        <p className="mt-1 max-w-md text-[13px] text-zinc-500">
          A PDF, .txt or .md file of notes or a transcript. Next you pick the projects and date, and Chaser turns the minutes
          into tasks and a recap for you to approve.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 text-[13px]">
        <label className="cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900">
          Choose a file
          <input
            type="file"
            accept={MINUTES_FILE_TYPES}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFile(file);
              e.target.value = "";
            }}
          />
        </label>
        <button type="button" onClick={onPaste} className="text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-300">
          or paste them instead
        </button>
      </div>
    </div>
  );
}
