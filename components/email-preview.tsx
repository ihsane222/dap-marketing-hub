"use client";

import { useState, useRef, useEffect } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmailPreviewProps {
  html: string;
  mode?: "desktop" | "mobile";
}

export default function EmailPreview({
  html,
  mode: initialMode = "desktop",
}: EmailPreviewProps) {
  const [mode, setMode] = useState<"desktop" | "mobile">(initialMode);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(html);
    doc.close();
  }, [html]);

  const width = mode === "desktop" ? 600 : 375;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Mode toggle */}
      <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
        <button
          onClick={() => setMode("desktop")}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            mode === "desktop"
              ? "bg-dap-primary text-white"
              : "text-gray-500 hover:text-dap-text"
          )}
        >
          <Monitor size={14} />
          Desktop
        </button>
        <button
          onClick={() => setMode("mobile")}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            mode === "mobile"
              ? "bg-dap-primary text-white"
              : "text-gray-500 hover:text-dap-text"
          )}
        >
          <Smartphone size={14} />
          Mobile
        </button>
      </div>

      {/* Preview frame */}
      <div
        className="rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-200"
        style={{ width: `${width}px`, maxWidth: "100%" }}
      >
        <iframe
          ref={iframeRef}
          title="Apercu email"
          sandbox="allow-same-origin"
          className="h-[500px] w-full rounded-lg"
          style={{ border: "none" }}
        />
      </div>
    </div>
  );
}
