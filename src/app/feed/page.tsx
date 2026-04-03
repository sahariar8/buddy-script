"use client";

import { AuthProvider } from "@/context/AuthContext";
import FeedContent from "@/components/FeedContent";

export default function FeedPage() {
  return (
    <AuthProvider>
      <FeedContent />
    </AuthProvider>
  );
}
