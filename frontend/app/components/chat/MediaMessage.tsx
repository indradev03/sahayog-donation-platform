"use client";

import { useState } from "react";
import { X, ZoomIn, Play } from "lucide-react";
import { IMAGE_WIDTH, optimizeImageUrl } from "@/app/lib/utils/getImageUrl";
import type { MediaAttachment } from "@/app/lib/api/chat.api";

interface MediaMessageProps {
  attachment: MediaAttachment;
  caption?: string;
  className?: string;
}

export default function MediaMessage({
  attachment,
  caption,
  className = "",
}: MediaMessageProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (attachment.fileType === "image") {
    return (
      <>
        <div className={`relative group ${className}`}>
          <img
            src={optimizeImageUrl(attachment.url, IMAGE_WIDTH.card)}
            alt={caption || "Shared image"}
            decoding="async"
            className="max-w-full max-h-80 rounded-lg cursor-pointer object-contain"
            onClick={() => setIsFullscreen(true)}
          />
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors opacity-0 group-hover:opacity-100"
            aria-label="View full screen"
          >
            <ZoomIn className="text-white" size={24} />
          </button>
          {(attachment.width || attachment.height) && (
            <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded">
              {attachment.width}×{attachment.height}
            </div>
          )}
        </div>

        {isFullscreen && (
          <div
            className="theme-fixed fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setIsFullscreen(false)}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFullscreen(false);
              }}
              className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
              aria-label="Close"
            >
              <X size={24} />
            </button>
            <img
              src={attachment.url}
              alt={caption || "Shared image"}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </>
    );
  }

  if (attachment.fileType === "video") {
    return (
      <div className={`relative ${className}`}>
        <video
          src={attachment.url}
          controls
          preload="metadata"
          className="max-w-full max-h-80 rounded-lg"
        >
          Your browser does not support the video tag.
        </video>
        {attachment.durationSec && (
          <div className="absolute bottom-12 left-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded">
            {formatDuration(attachment.durationSec)}
          </div>
        )}
        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded">
          {formatFileSize(attachment.sizeBytes)}
        </div>
      </div>
    );
  }

  return null;
}
