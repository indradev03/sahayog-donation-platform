"use client";

import { useRef, useState } from "react";
import { Image as ImageIcon, Video, X, Loader2, Image as ImageIconLucide } from "lucide-react";
import { uploadChatMediaApi } from "@/app/lib/api/chat.api";
import type { MediaAttachment } from "@/app/lib/api/chat.api";

interface MediaUploadProps {
  conversationId: string;
  onMediaUploaded: (attachment: MediaAttachment, caption: string) => void;
  disabled?: boolean;
}

export default function MediaUpload({
  conversationId,
  onMediaUploaded,
  disabled,
}: MediaUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{
    url: string;
    type: "image" | "video";
    file: File;
  } | null>(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const validVideoTypes = ["video/mp4", "video/webm"];
    const validTypes = [...validImageTypes, ...validVideoTypes];

    if (!validTypes.includes(file.type)) {
      setError("Only JPG, PNG, WebP images and MP4, WebM videos are allowed");
      return;
    }

    // Validate file size (max 50MB for videos, 10MB for images)
    const maxSize = file.type.startsWith("video/") ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(
        file.type.startsWith("video/")
          ? "Video size must be less than 50MB"
          : "Image size must be less than 10MB",
      );
      return;
    }

    setError(null);

    // Create preview
    const url = URL.createObjectURL(file);
    const type = file.type.startsWith("video/") ? "video" : "image";
    setPreview({ url, type, file });
    setCaption("");
  };

  const handleUpload = async () => {
    if (!preview) return;

    setUploading(true);
    setError(null);

    try {
      const res = await uploadChatMediaApi(conversationId, preview.file);
      onMediaUploaded(res.data, caption);
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to upload media");
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setPreview(null);
    setCaption("");
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm"
        onChange={handleFileSelect}
        className="hidden"
      />

      {!preview ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleImageClick}
            disabled={disabled}
            className="p-2 rounded-full text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            aria-label="Attach image or video"
          >
            <ImageIcon size={20} />
          </button>
        </div>
      ) : (
        <div className="absolute bottom-full left-0 right-0 mb-2 p-3 bg-white border border-slate-200 rounded-xl shadow-lg shadow-slate-900/10 w-80">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                preview.type === "image" ? "bg-emerald-100 text-emerald-600" : "bg-purple-100 text-purple-600"
              }`}>
                {preview.type === "image" ? <ImageIconLucide size={12} /> : <Video size={12} />}
              </div>
              <span className="text-xs font-semibold text-gray-800">
                {preview.type === "image" ? "Image" : "Video"}
              </span>
              <span className="text-[10px] text-gray-400">
                {formatFileSize(preview.file.size)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              disabled={uploading}
              className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
              aria-label="Close"
            >
              <X size={14} />
            </button>
          </div>

          {/* Preview */}
          <div className="relative mb-2 bg-gray-50 rounded-lg overflow-hidden">
            {preview.type === "image" ? (
              <img
                src={preview.url}
                alt="Preview"
                className="w-full max-h-40 object-contain"
              />
            ) : (
              <video
                src={preview.url}
                controls
                preload="metadata"
                className="w-full max-h-40"
              />
            )}
          </div>

          {/* Caption Input */}
          <div className="mb-2">
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add caption..."
              rows={1}
              maxLength={500}
              disabled={uploading}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 disabled:bg-gray-50 transition-all"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-2 p-2 bg-red-50 border border-red-100 rounded-lg">
              <p className="text-[10px] text-red-600">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={uploading}
              className="flex-1 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={uploading}
              className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 rounded-lg shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
            >
              {uploading ? (
                <>
                  <Loader2 size={12} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                "Send"
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
