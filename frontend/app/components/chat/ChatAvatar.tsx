"use client";

import { useState } from "react";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";

// Profile photo with an initial-letter fallback
export default function ChatAvatar({
  name,
  image,
  size = "md",
}: {
  name: string;
  image?: string;
  size?: "sm" | "md" | "lg";
}) {
  const [broken, setBroken] = useState(false);
  const dims = {
    sm: "w-10 h-10 text-sm",
    md: "w-11 h-11 text-base",
    lg: "w-20 h-20 text-2xl",
  }[size];

  if (image && !broken) {
    return (
      <img
        loading="lazy"
        decoding="async"
        src={resolveUploadUrl("profile", image, IMAGE_WIDTH.avatar)}
        alt={name}
        onError={() => setBroken(true)}
        className={`${dims} rounded-full object-cover shrink-0 ring-2 ring-emerald-500/15`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dims} rounded-full shrink-0 flex items-center justify-center font-semibold text-white bg-gradient-to-br from-emerald-700 to-green-700`}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </div>
  );
}
