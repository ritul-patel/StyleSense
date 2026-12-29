"use client";

import { AppIcon } from "@/components/ui/AppIcon";

export default function ShareButton({ title }: { title: string }) {
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
    }
  }

  return (
    <button onClick={share} className="flex items-center gap-1 text-[#002b92] font-medium hover:underline">
      <AppIcon name="share" size={14} /> Share
    </button>
  );
}
