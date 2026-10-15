"use client";

import { Suspense } from "react";
import MessagesView, {
  MessagesViewSkeleton,
} from "@/app/components/chat/MessagesView";

export default function DonorMessagesPage() {
  // useSearchParams (selected conversation) needs a Suspense boundary
  return (
    <Suspense fallback={<MessagesViewSkeleton />}>
      <MessagesView role="donor" />
    </Suspense>
  );
}
